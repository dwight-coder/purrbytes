const { ethers } = require('hardhat');

const NFT_ADDR = '0xD5b32CEf1f40Fd26c377CFaDDEb499099c8ceaf8';
const NEW_PRE_REVEAL_URI = 'ipfs://bafybeicon5fpxcbcvjbnj4lby36eqhno62cj4qs4qbq2d7d5pxebo6mrkm/';
const NEW_COUNT = 23;

async function main() {
  const [owner] = await ethers.getSigners();
  const nft = await ethers.getContractAt('PurrBytes', NFT_ADDR);
  console.log('owner:', owner.address);
  console.log('before URI:', await nft.preRevealURI());
  console.log('before count:', (await nft.preRevealCount()).toString());
  await (await nft.setPreRevealURI(NEW_PRE_REVEAL_URI)).wait();
  await (await nft.setPreRevealCount(NEW_COUNT)).wait();
  console.log('after URI: ', await nft.preRevealURI());
  console.log('after count:', (await nft.preRevealCount()).toString());
}

main().catch((e) => {
  console.error(e.shortMessage || e.message);
  process.exit(1);
});
