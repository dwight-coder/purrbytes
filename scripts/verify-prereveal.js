const { ethers } = require('hardhat');

const NFT_ADDR = '0xbD3d90C3f91dA038A1d176da74Ee8e450B2B29DD';

async function main() {
  const [deployer] = await ethers.getSigners();
  const nft = await ethers.getContractAt('PurrBytes', NFT_ADDR);

  const price = await nft.price();
  const bal = await nft.balanceOf(deployer.address);
  // mint up to 2 for the rotation check
  const need = 2n - bal;
  if (need > 0n) {
    await (await nft.mintPublic(Number(need), [], { value: price * need })).wait();
  }

  const uri0 = await nft.tokenURI(0);
  const uri1 = await nft.tokenURI(1);
  console.log('revealed:', await nft.revealed());
  console.log('tokenURI(0):', uri0);
  console.log('tokenURI(1):', uri1);
  console.log('rotate differs:', uri0 !== uri1);
  console.log('preRevealURI:', await nft.preRevealURI());
}

main().catch((e) => {
  console.error(e.shortMessage || e.message);
  process.exit(1);
});
