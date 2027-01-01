const { ethers } = require('hardhat');
async function main() {
  const nft = await ethers.getContractAt('PurrBytes', '0x9002dD8fA5262585FaaF2586318D1e3c738575b4');
  console.log('totalMinted:', (await nft.totalMinted()).toString());
  console.log('ownerOf(9) :', await nft.ownerOf(9));
  console.log('ownerOf(10):', await nft.ownerOf(10));
  console.log('tokenURI(9):', await nft.tokenURI(9));
  console.log('tokenURI(10):', await nft.tokenURI(10));
}
main().catch(e => { console.error(e.message); process.exit(1); });
