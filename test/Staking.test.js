const { expect } = require('chai');
const { ethers } = require('hardhat');
const { time } = require('@nomicfoundation/hardhat-network-helpers');

const DAY = 86400;
const EPS = ethers.parseEther('0.01');

function expectApprox(actual, expected) {
  const diff = actual > expected ? actual - expected : expected - actual;
  expect(diff).to.be.lt(EPS);
}

describe('PurrBytes', function () {
  it('mints 0-indexed IDs, enforces the 10k cap, and builds tokenURI', async function () {
    const [owner, alice] = await ethers.getSigners();
    const PurrBytes = await ethers.getContractFactory('PurrBytes');
    const nft = await PurrBytes.deploy('ipfs://test/', ethers.ZeroHash);
    await nft.waitForDeployment();

    await nft.setPreRevealURI('ipfs://prereveal/');
    await nft.mint(alice.address, 14);
    expect(await nft.ownerOf(0)).to.equal(alice.address);
    expect(await nft.ownerOf(4)).to.equal(alice.address);
    expect(await nft.totalMinted()).to.equal(14n);
    expect(await nft.totalSupply()).to.equal(14n);

    // pre-reveal: rotates through 12 labels by tokenId % 12
    expect(await nft.tokenURI(0)).to.equal('ipfs://prereveal/0.json');
    expect(await nft.tokenURI(5)).to.equal('ipfs://prereveal/5.json');
    expect(await nft.tokenURI(11)).to.equal('ipfs://prereveal/11.json');
    expect(await nft.tokenURI(12)).to.equal('ipfs://prereveal/0.json');
    expect(await nft.tokenURI(13)).to.equal('ipfs://prereveal/1.json');

    // reveal: real per-token metadata
    await nft.reveal();
    expect(await nft.tokenURI(0)).to.equal('ipfs://test/0.json');
    expect(await nft.tokenURI(4)).to.equal('ipfs://test/4.json');

    await expect(nft.mint(alice.address, 9996)).to.be.revertedWith('max supply');
  });

  it('only owner can mint', async function () {
    const [, alice] = await ethers.getSigners();
    const PurrBytes = await ethers.getContractFactory('PurrBytes');
    const nft = await PurrBytes.deploy('ipfs://test/', ethers.ZeroHash);
    await nft.waitForDeployment();
    await expect(nft.connect(alice).mint(alice.address, 1)).to.be.revertedWithCustomError(
      nft,
      'OwnableUnauthorizedAccount',
    );
  });
});

describe('PurrBytesStaking', function () {
  async function deploy() {
    const [owner, alice, bob] = await ethers.getSigners();

    const NFT = await ethers.getContractFactory('MockNFT');
    const nft = await NFT.deploy();
    await nft.waitForDeployment();

    const Token = await ethers.getContractFactory('NipToken');
    const token = await Token.deploy();
    await token.waitForDeployment();

    // Fixed rate: 10 NIP per NFT per day.
    const Staking = await ethers.getContractFactory('PurrBytesStaking');
    const staking = await Staking.deploy(
      await nft.getAddress(),
      await token.getAddress(),
      ethers.parseEther('10'),
    );
    await staking.waitForDeployment();

    return { owner, alice, bob, nft, token, staking };
  }

  it('stakes, accrues fixed-rate rewards, claims, and unstakes', async function () {
    const { alice, nft, token, staking } = await deploy();

    await nft.mint(alice.address);
    await nft.mint(alice.address);

    await nft.connect(alice).setApprovalForAll(await staking.getAddress(), true);
    await staking.connect(alice).stake([1, 2]);

    expect(await staking.stakedCount(alice.address)).to.equal(2n);
    expect(await staking.totalStaked()).to.equal(2n);
    expect(await nft.ownerOf(1)).to.equal(await staking.getAddress());
    expect(await staking.stakedTokenIdsOf(alice.address)).to.deep.equal([1n, 2n]);

    await time.increase(DAY);

    // 2 NFTs * 10 NIP/day = ~20 NIP.
    expectApprox(await staking.pendingRewardsOf(alice.address), ethers.parseEther('20'));

    await token.mint(await staking.getAddress(), ethers.parseEther('1000'));
    await staking.connect(alice).claim();
    expectApprox(await token.balanceOf(alice.address), ethers.parseEther('20'));

    await staking.connect(alice).unstake([1, 2]);
    expect(await nft.ownerOf(1)).to.equal(alice.address);
    expect(await staking.stakedCount(alice.address)).to.equal(0n);
    expect(await staking.totalStaked()).to.equal(0n);
  });

  it('rejects staking an NFT that is already staked', async function () {
    const { alice, nft, staking } = await deploy();
    await nft.mint(alice.address);
    await nft.connect(alice).setApprovalForAll(await staking.getAddress(), true);
    await staking.connect(alice).stake([1]);
    await expect(staking.connect(alice).stake([1])).to.be.revertedWith('already staked');
  });

  it('rejects unstaking an NFT staked by someone else', async function () {
    const { alice, bob, nft, staking } = await deploy();
    await nft.mint(alice.address);
    await nft.connect(alice).setApprovalForAll(await staking.getAddress(), true);
    await staking.connect(alice).stake([1]);
    await expect(staking.connect(bob).unstake([1])).to.be.revertedWith('not staker');
  });

  it('rejects staking while paused', async function () {
    const { owner, alice, nft, staking } = await deploy();
    await nft.mint(alice.address);
    await staking.connect(owner).pause();
    await nft.connect(alice).setApprovalForAll(await staking.getAddress(), true);
    await expect(staking.connect(alice).stake([1])).to.be.revertedWithCustomError(
      staking,
      'EnforcedPause',
    );
  });

  it('accrues at the old rate before a rate change', async function () {
    const { owner, alice, nft, token, staking } = await deploy();
    await nft.mint(alice.address);
    await nft.connect(alice).setApprovalForAll(await staking.getAddress(), true);
    await staking.connect(alice).stake([1]);

    await time.increase(DAY);

    await staking.connect(owner).setRewardRate(ethers.parseEther('20'));

    await token.mint(await staking.getAddress(), ethers.parseEther('1000'));
    await staking.connect(alice).claim();
    expectApprox(await token.balanceOf(alice.address), ethers.parseEther('10'));
  });

  it('blocks reentrancy during unstake', async function () {
    const { nft, token, staking } = await deploy();

    const Probe = await ethers.getContractFactory('ReentrancyProbe');
    const probe = await Probe.deploy();
    await probe.waitForDeployment();
    await probe.setStaking(await staking.getAddress());

    await nft.mint(await probe.getAddress());
    await probe.stakeOne(await nft.getAddress(), 1);

    await token.mint(await staking.getAddress(), ethers.parseEther('1000'));
    await time.increase(DAY);

    await probe.unstakeOne(1);

    expect(await probe.attempted()).to.equal(true);
    expect(await probe.reenterSucceeded()).to.equal(false);
  });

  it('owner can recover a stuck NFT but not a staked one', async function () {
    const { owner, alice, nft, staking } = await deploy();

    const NFT2 = await ethers.getContractFactory('MockNFT');
    const nft2 = await NFT2.deploy();
    await nft2.waitForDeployment();
    await nft2.mint(alice.address);
    await nft2.connect(alice).transferFrom(alice.address, await staking.getAddress(), 1);
    expect(await nft2.ownerOf(1)).to.equal(await staking.getAddress());

    await staking.connect(owner).recoverNFT(await nft2.getAddress(), 1);
    expect(await nft2.ownerOf(1)).to.equal(owner.address);

    await nft.mint(alice.address);
    await nft.connect(alice).setApprovalForAll(await staking.getAddress(), true);
    await staking.connect(alice).stake([1]);
    await expect(staking.connect(owner).recoverNFT(await nft.getAddress(), 1)).to.be.revertedWith(
      'staked',
    );
  });

  it('rejects an absurd reward rate', async function () {
    const { owner, staking } = await deploy();
    await expect(staking.connect(owner).setRewardRate(ethers.parseEther('2000000'))).to.be.revertedWith(
      'rate too high',
    );
  });

  it('rejects duplicate token IDs in a single call', async function () {
    const { alice, nft, staking } = await deploy();
    await nft.mint(alice.address);
    await nft.connect(alice).setApprovalForAll(await staking.getAddress(), true);
    await expect(staking.connect(alice).stake([1, 1])).to.be.revertedWith('already staked');

    await nft.mint(alice.address);
    await staking.connect(alice).stake([1, 2]);
    await expect(staking.connect(alice).unstake([1, 1])).to.be.revertedWith('not staker');
  });

  it('enforces the 50M NIP max supply cap', async function () {
    const { owner, token } = await deploy();
    expect(await token.MAX_SUPPLY()).to.equal(ethers.parseEther('50000000'));
    await token.mint(owner.address, ethers.parseEther('50000000'));
    await expect(token.mint(owner.address, 1)).to.be.revertedWith('exceeds max supply');
  });
});
