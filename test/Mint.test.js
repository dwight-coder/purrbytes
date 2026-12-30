const { expect } = require('chai');
const { ethers } = require('hardhat');
const { MerkleTree } = require('merkletreejs');
const keccak256 = require('keccak256');

const PRICE = ethers.parseEther('0.00064');

function makeMerkle(addresses) {
  if (addresses.length === 0) {
    return { root: ethers.ZeroHash, proofFor: () => [] };
  }
  const leaves = addresses.map((a) => keccak256(Buffer.from(a.slice(2), 'hex')));
  const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
  return {
    root: tree.getHexRoot(),
    proofFor(a) {
      return tree.getHexProof(keccak256(Buffer.from(a.slice(2), 'hex')));
    },
  };
}

describe('PurrBytes public mint', function () {
  async function deploy(whitelist = []) {
    const [owner, alice, bob] = await ethers.getSigners();
    const m = makeMerkle(whitelist);
    const PurrBytes = await ethers.getContractFactory('PurrBytes');
    const nft = await PurrBytes.deploy('ipfs://test/', m.root);
    await nft.waitForDeployment();
    await nft.setPublicMintOpen(true);
    return { owner, alice, bob, nft, m };
  }

  it('charges 0.00064 ETH per token for non-holders', async function () {
    const { alice, nft } = await deploy();
    await nft.connect(alice).mintPublic(2, [], { value: PRICE * 2n });
    expect(await nft.balanceOf(alice.address)).to.equal(2n);

    // underpay rejected
    await expect(nft.connect(alice).mintPublic(1, [], { value: 0 })).to.be.revertedWith(
      'wrong payment',
    );
  });

  it('enforces the 3-per-wallet cap', async function () {
    const { alice, nft } = await deploy();
    await nft.connect(alice).mintPublic(3, [], { value: PRICE * 3n });
    expect(await nft.balanceOf(alice.address)).to.equal(3n);
    await expect(nft.connect(alice).mintPublic(1, [], { value: PRICE })).to.be.revertedWith(
      'max per wallet',
    );
  });

  it('gives a UPO holder their first mint free', async function () {
    const [, alice] = await ethers.getSigners();
    const { nft, m } = await deploy([alice.address]);
    const proof = m.proofFor(alice.address);
    await nft.connect(alice).mintPublic(1, proof, { value: 0 });
    expect(await nft.balanceOf(alice.address)).to.equal(1n);
    expect(await nft.freeMintClaimed(alice.address)).to.equal(true);
  });

  it('UPO holder pays for tokens 2 and 3', async function () {
    const [, alice] = await ethers.getSigners();
    const { nft, m } = await deploy([alice.address]);
    const proof = m.proofFor(alice.address);

    // 1 free
    await nft.connect(alice).mintPublic(1, proof, { value: 0 });
    // token 2 and 3 paid
    await nft.connect(alice).mintPublic(2, proof, { value: PRICE * 2n });
    expect(await nft.balanceOf(alice.address)).to.equal(3n);
    await expect(nft.connect(alice).mintPublic(1, proof, { value: PRICE })).to.be.revertedWith(
      'max per wallet',
    );
  });

  it('non-holder cannot get the free mint with a fake proof', async function () {
    const { bob, nft } = await deploy([/* empty whitelist */]);
    await expect(nft.connect(bob).mintPublic(1, [], { value: 0 })).to.be.revertedWith(
      'wrong payment',
    );
  });

  it('mint is blocked while closed', async function () {
    const { owner, alice, nft } = await deploy();
    await nft.setPublicMintOpen(false);
    await expect(nft.connect(alice).mintPublic(1, [], { value: PRICE })).to.be.revertedWith(
      'mint closed',
    );
    await nft.setPublicMintOpen(true);
  });
});
