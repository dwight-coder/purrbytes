const { ethers } = require('hardhat');
async function main() {
  const nft = await ethers.getContractAt('PurrBytes', '0x9002dD8fA5262585FaaF2586318D1e3c738575b4');
  console.log('totalMinted:', (await nft.totalMinted()).toString());
  for (const id of [11, 12, 13, 14]) {
    console.log(`ownerOf(${id}):`, await nft.ownerOf(id));
  }
}
main().catch(e => { console.error(e.message); process.exit(1); });
