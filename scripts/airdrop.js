const { ethers } = require('hardhat');

const NFT = '0x9002dD8fA5262585FaaF2586318D1e3c738575b4';
const WALLETS = [
  '0xB1D7D9FaE4C63AfDe60966c0d6C3CEf9EA10c45c',
  '0x6dadae8c9fa298833c7bc83663a83d25eebcf080',
  '0x79c7fb73b7d673f15dc7ebd3bd0d574d851cdf00',
  '0x5d8F20a68406dd25DD17e666e6FC5f4601ce0746',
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
