const { ethers } = require('hardhat');

const NFT_ADDR = '0x5E52A6f3DD8C5A7D61ab14FaA244870e8a941421';

async function main() {
  const [deployer] = await ethers.getSigners();
  const nft = await ethers.getContractAt('PurrBytes', NFT_ADDR);

  const price = await nft.price();
  console.log('price (ETH):', ethers.formatEther(price));
  console.log('publicMintOpen:', await nft.publicMintOpen());
  console.log('MAX_PER_WALLET:', (await nft.MAX_PER_WALLET()).toString());
  console.log('merkleRoot set:', (await nft.merkleRoot()) !== ethers.ZeroHash);

  await (await nft.mintPublic(1, [], { value: price })).wait();
  console.log('minted 1 (paid) | balance:', (await nft.balanceOf(deployer.address)).toString());
  console.log('tokenURI(0):', await nft.tokenURI(0));
}

main().catch((e) => {
  console.error(e.shortMessage || e.message);
  process.exit(1);
});
