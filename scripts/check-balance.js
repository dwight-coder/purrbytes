const { ethers } = require('hardhat');

async function main() {
  const [deployer] = await ethers.getSigners();
  const balance = await ethers.provider.getBalance(deployer.address);
  const network = await ethers.provider.getNetwork();
  console.log('network chainId:', network.chainId.toString());
  console.log('address:', deployer.address);
  console.log('balance:', ethers.formatEther(balance), 'ETH');
}

main().catch((e) => {
  console.error('ERR:', e.shortMessage || e.message);
  process.exit(1);
});
