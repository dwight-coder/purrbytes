const { ethers } = require('hardhat');

const NFT = '0x9002dD8fA5262585FaaF2586318D1e3c738575b4';
const WALLETS = [
  '0x1b60cEEcf37116b3D2f4C6dbFD5241138e0A02e6',
  '0x5a0541327e0a4fa4a0467c982ab8fa13589d935a',
];

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log('owner:', deployer.address);
  const nft = await ethers.getContractAt('PurrBytes', NFT);
  console.log('totalMinted before:', (await nft.totalMinted()).toString());

  for (const w of WALLETS) {
    const tx = await nft.mint(w, 1);
    await tx.wait();
    console.log('minted 1 to', w, '| tx', tx.hash);
  }

  console.log('totalMinted after:', (await nft.totalMinted()).toString());
}

main().catch((e) => { console.error(e); process.exit(1); });
