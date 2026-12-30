const { ethers } = require('ethers');

const RPC = 'https://rpc.mainnet.chain.robinhood.com';
const NFT = '0x686f123007C1C63eb65C48BCB94199134b9D8434';
const NIP = '0x6Ad33B2f7AC0F30Cf86992144C439cd722FaFcdB';
const STAKING = '0xa708B562C9e9aD0e8d655262f899f8C6f8856A96';

const nftAbi = ['function totalMinted() view returns (uint256)','function preRevealCount() view returns (uint256)','function revealed() view returns (bool)','function publicMintOpen() view returns (bool)','function price() view returns (uint256)','function merkleRoot() view returns (bytes32)'];
const nipAbi = ['function totalSupply() view returns (uint256)','function balanceOf(address) view returns (uint256)'];
const stakingAbi = ['function totalStaked() view returns (uint256)'];

(async () => {
  const p = new ethers.JsonRpcProvider(RPC);
  const nft = new ethers.Contract(NFT, nftAbi, p);
  const nip = new ethers.Contract(NIP, nipAbi, p);
  const staking = new ethers.Contract(STAKING, stakingAbi, p);

  console.log('NFT totalMinted:   ', (await nft.totalMinted()).toString());
  console.log('preRevealCount:    ', (await nft.preRevealCount()).toString());
  console.log('revealed:          ', await nft.revealed());
  console.log('publicMintOpen:    ', await nft.publicMintOpen());
  console.log('price (ETH):       ', ethers.formatEther(await nft.price()));
  console.log('merkleRoot set:    ', (await nft.merkleRoot()) !== ethers.ZeroHash);
  console.log('NIP totalSupply:   ', ethers.formatEther(await nip.totalSupply()));
  console.log('pool balance:      ', ethers.formatEther(await nip.balanceOf(STAKING)));
  console.log('totalStaked:       ', (await staking.totalStaked()).toString());
})().catch((e) => { console.error('ERR:', e.shortMessage || e.message); process.exit(1); });
