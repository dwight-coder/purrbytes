const { ethers } = require('hardhat');

const NFT = '0x9002dD8fA5262585FaaF2586318D1e3c738575b4';
const NEW_ROOT = '0xbc486447eadfeb999831937fe099a8ac39d753d7c575610a421ac98a1e738f51';

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log('using:', deployer.address);
  const nft = await ethers.getContractAt('PurrBytes', NFT);
  console.log('old root:', await nft.merkleRoot());
  const tx = await nft.setMerkleRoot(NEW_ROOT);
  await tx.wait();
  console.log('new root:', await nft.merkleRoot());
}

main().catch((e) => { console.error(e); process.exit(1); });
