// Verify the testnet deploy end-to-end: mint -> stake -> reward math.
const { ethers } = require('hardhat');

const NFT_ADDR = '0xe323d5C3C91dd404413F832484b2BE80184B3053';
const NIP_ADDR = '0xd95Df6ED1B1Df5459050f8a245C74a6a1518dE82';
const STAKING_ADDR = '0x0d75fad35Bf55c8Dd026D38989161e8468257104';

async function main() {
  const [deployer] = await ethers.getSigners();

  const nft = await ethers.getContractAt('PurrBytes', NFT_ADDR);
  const nip = await ethers.getContractAt('NipToken', NIP_ADDR);
  const staking = await ethers.getContractAt('PurrBytesStaking', STAKING_ADDR);

  await (await nft.mint(deployer.address, 2)).wait();
  console.log('minted 2 NFTs | totalMinted:', (await nft.totalMinted()).toString());
  console.log('tokenURI(0):', await nft.tokenURI(0));
  console.log('tokenURI(1):', await nft.tokenURI(1));

  await (await nft.setApprovalForAll(STAKING_ADDR, true)).wait();
  await (await staking.stake([0, 1])).wait();
  console.log('staked [0,1] | totalStaked:', (await staking.totalStaked()).toString());
  console.log('stakedCount(deployer):', (await staking.stakedCount(deployer.address)).toString());
  console.log('stakedTokenIdsOf:', (await staking.stakedTokenIdsOf(deployer.address)).map((x) => x.toString()));
  console.log('pendingRewards (t=0):', ethers.formatEther(await staking.pendingRewardsOf(deployer.address)));
  console.log('rewardPerTokenPerDay:', ethers.formatEther(await staking.rewardPerTokenPerDay()), 'NIP/NFT/day');
  console.log('NIP balance of staking (pool):', ethers.formatEther(await nip.balanceOf(STAKING_ADDR)));

  // advance 1 day and re-check accrual
  await ethers.provider.send('evm_increaseTime', [86400]);
  await ethers.provider.send('evm_mine', []);
  console.log('pendingRewards after 1 day (expect ~20 NIP):', ethers.formatEther(await staking.pendingRewardsOf(deployer.address)));

  // claim
  await (await staking.claim()).wait();
  console.log('NIP balance of deployer after claim:', ethers.formatEther(await nip.balanceOf(deployer.address)));

  // unstake
  await (await staking.unstake([0, 1])).wait();
  console.log('unstaked | totalStaked:', (await staking.totalStaked()).toString());
  console.log('NFT owner of 0 back to deployer:', (await nft.ownerOf(0)).toLowerCase() === deployer.address.toLowerCase());
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
