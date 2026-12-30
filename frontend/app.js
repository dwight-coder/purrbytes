import { ethers } from 'https://cdn.jsdelivr.net/npm/ethers@6.13.4/dist/ethers.min.js';

// ---- config (mainnet) ----
const CHAIN_ID = 4663; // Robinhood Chain mainnet
const CHAIN_HEX = '0x1237';
const CHAIN_NAME = 'Robinhood Chain';
const RPC_URL = 'https://rpc.mainnet.chain.robinhood.com';

const NFT_ADDR = '0x9002dD8fA5262585FaaF2586318D1e3c738575b4';
const NIP_ADDR = '0xb2EdC483fcA32d5cC76aB56B3bc42aF615652271';
const STAKING_ADDR = '0x4696e7Adc9a1b8C0143f38df52396729c245728f';
const IMG_CID = 'bafybeic2o7o2rmginscuhzb57b7u5h5ifkb7hzmrschc6bu5zrwmqwrfvy';
// Pinata dedicated gateway (not rate-limited like the public one)
const GW = 'https://silver-adorable-mosquito-608.mypinata.cloud/ipfs';
const IMG_BASE = `${GW}/${IMG_CID}/`;
const PRE_IMG_CID = 'bafybeibpey4bs6hdtgn3km62nd5xkjxfplca6na25buk2gqssrj3bnkl7e';
const PRE_IMG_BASE = `${GW}/${PRE_IMG_CID}/`;

// minimal ABIs
const NFT_ABI = [
  'function mintPublic(uint256 amount, bytes32[] calldata proof) external payable',
  'function balanceOf(address) view returns (uint256)',
  'function tokenOfOwnerByIndex(address,uint256) view returns (uint256)',
  'function price() view returns (uint256)',
  'function totalMinted() view returns (uint256)',
  'function freeMintClaimed(address) view returns (bool)',
  'function MAX_PER_WALLET() view returns (uint256)',
  'function tokenURI(uint256) view returns (string)',
  'function revealed() view returns (bool)',
  'function preRevealCount() view returns (uint256)',
  'function setApprovalForAll(address,bool) external',
  'function isApprovedForAll(address,address) view returns (bool)',
];
const NIP_ABI = [
  'function balanceOf(address) view returns (uint256)',
  'function symbol() view returns (string)',
];
const STAKING_ABI = [
  'function stake(uint256[] calldata) external',
  'function unstake(uint256[] calldata) external',
  'function claim() external',
  'function pendingRewardsOf(address) view returns (uint256)',
  'function stakedTokenIdsOf(address) view returns (uint256[])',
  'function totalStaked() view returns (uint256)',
];

let provider, signer, account;
let nft, nip, staking;
let upoProofs = {};
let amount = 1;
let revealed = false;
let preRevealCount = 12;
let ownedIds = [];      // token ids in wallet
let stakedIds = [];     // token ids staked
let selected = new Set();

const $ = (id) => document.getElementById(id);

// ---- read-only provider for pre-connect stats ----
const ro = new ethers.JsonRpcProvider(RPC_URL);

// image for a token: pre-reveal can (tokenId % count) until reveal, then real cat
function imgFor(id) {
  if (revealed) return IMG_BASE + String(id).padStart(5, '0') + '.png';
  return PRE_IMG_BASE + (id % preRevealCount) + '.png';
}

async function initReadOnly() {
  const n = new ethers.Contract(NFT_ADDR, NFT_ABI, ro);
  const s = new ethers.Contract(STAKING_ADDR, STAKING_ABI, ro);
  try {
    $('minted').textContent = (await n.totalMinted()).toString();
    $('total-staked').textContent = (await s.totalStaked()).toString();
  } catch (e) { /* ignore */ }
}

// ---- grid (incremental "Show more") ----
const GRID_TOTAL = 10000;
const GRID_STEP = 200;
let gridShown = 0;

async function buildGrid() {
  try {
    const n = new ethers.Contract(NFT_ADDR, NFT_ABI, ro);
    revealed = await n.revealed();
    preRevealCount = Number(await n.preRevealCount());
  } catch (e) { /* ignore */ }
  showMore();
}

function showMore() {
  const grid = $('punk-grid');
  const frag = document.createDocumentFragment();
  const end = Math.min(gridShown + GRID_STEP, GRID_TOTAL);
  for (let i = gridShown; i < end; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const img = document.createElement('img');
    img.loading = 'lazy';
    img.src = imgFor(i);
    img.alt = '#' + i;
    img.title = '#' + i;
    cell.appendChild(img);
    frag.appendChild(cell);
  }
  grid.appendChild(frag);
  gridShown = end;
  updateShowMoreBtn();
}

function updateShowMoreBtn() {
  const btn = $('show-more');
  if (!btn) return;
  if (gridShown >= GRID_TOTAL) {
    btn.style.display = 'none';
  } else {
    btn.style.display = '';
    btn.textContent = `Show more (${gridShown} / ${GRID_TOTAL} shown)`;
  }
}

// ---- connect ----
async function connect() {
  if (!window.ethereum) { setMsg('msg', 'No wallet found. Install MetaMask.', true); return; }
  try {
    await window.ethereum.request({ method: 'eth_requestAccounts' });
    const chainId = await window.ethereum.request({ method: 'eth_chainId' });
    if (chainId !== CHAIN_HEX) {
      try {
        await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: CHAIN_HEX }] });
      } catch (e) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{ chainId: CHAIN_HEX, chainName: CHAIN_NAME, rpcUrls: [RPC_URL], nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 } }],
        });
      }
    }
    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    account = (await signer.getAddress()).toLowerCase();
    nft = new ethers.Contract(NFT_ADDR, NFT_ABI, signer);
    nip = new ethers.Contract(NIP_ADDR, NIP_ABI, signer);
    staking = new ethers.Contract(STAKING_ADDR, STAKING_ABI, signer);
    $('addr').textContent = account.slice(0, 6) + '…' + account.slice(-4);
    $('connect').textContent = 'Connected';
    $('disconnect').style.display = '';
    await refresh();
  } catch (e) {
    setMsg('msg', 'Connect failed: ' + (e.message || e), true);
  }
}

function disconnect() {
  provider = null;
  signer = null;
  account = null;
  nft = null;
  nip = null;
  staking = null;
  ownedIds = [];
  stakedIds = [];
  selected = new Set();
  $('addr').textContent = '';
  $('connect').textContent = 'Connect Wallet';
  $('disconnect').style.display = 'none';
  $('owned').textContent = '—';
  $('free-status').textContent = '—';
  $('nip-bal').textContent = '—';
  $('pending').textContent = '—';
  $('nft-count').textContent = '';
  $('my-nfts').innerHTML = '';
  updateStakeUI();
}

async function refresh() {
  if (!signer) return;
  const owned = await nft.balanceOf(account);
  $('owned').textContent = owned.toString();
  const isFree = !(await nft.freeMintClaimed(account)) && !!upoProofs[account];
  $('free-status').textContent = isFree ? '✅ 1 free available' : (await nft.freeMintClaimed(account)) ? 'used' : 'not a UPO holder';
  $('nip-bal').textContent = ethers.formatEther(await nip.balanceOf(account));
  $('total-staked').textContent = (await staking.totalStaked()).toString();
  updateCost();
  await loadNFTs();
}

async function loadNFTs() {
  if (!signer) return;
  const bal = Number(await nft.balanceOf(account));
  stakedIds = (await staking.stakedTokenIdsOf(account)).map((x) => Number(x));
  ownedIds = [];
  for (let i = 0; i < bal; i++) {
    ownedIds.push(Number(await nft.tokenOfOwnerByIndex(account, i)));
  }
  const stakedSet = new Set(stakedIds);
  selected = new Set();
  $('nft-count').textContent = `${ownedIds.length} in wallet · ${stakedIds.length} staked`;
  renderNFTs(stakedSet);
  updateStakeUI();
}

function updateStakeUI() {
  const hasCats = (ownedIds.length + stakedIds.length) > 0;
  $('stake-connect').style.display = !signer ? '' : 'none';
  $('stake-empty').style.display = (signer && !hasCats) ? '' : 'none';
  $('stake-active').style.display = (signer && hasCats) ? '' : 'none';
}

function renderNFTs(stakedSet) {
  const box = $('my-nfts');
  box.innerHTML = '';
  [...ownedIds, ...stakedIds].forEach((id) => {
    const st = stakedSet.has(id);
    const div = document.createElement('div');
    div.className = 'nft' + (selected.has(id) ? ' sel' : '') + (st ? ' staked' : '');
    div.innerHTML = `<img src="${imgFor(id)}" /><div class="id">#${id}</div>${st ? '<div class="st">staked</div>' : ''}`;
    div.onclick = () => {
      if (selected.has(id)) selected.delete(id); else selected.add(id);
      renderNFTs(stakedSet);
    };
    box.appendChild(div);
  });
}

function updateCost() {
  $('cost-note').textContent = `${amount} × 0.00064 ETH = ${(amount * 0.00064).toFixed(5)} ETH`;
}

// ---- mint ----
async function mint() {
  if (!signer) { setMsg('msg', 'Connect your wallet first.', true); return; }
  setMsg('msg', 'Minting…');
  try {
    const proof = upoProofs[account] || [];
    const freeAvail = !(await nft.freeMintClaimed(account)) && proof.length > 0;
    const paid = freeAvail ? amount - 1 : amount;
    const price = await nft.price();
    const tx = await nft.mintPublic(amount, proof, { value: price * BigInt(paid) });
    await tx.wait();
    setMsg('msg', `Minted ${amount} PurrBytes! 🐱`, false);
    await refresh();
  } catch (e) {
    setMsg('msg', 'Mint failed: ' + shortErr(e), true);
  }
}

// ---- staking ----
async function stakeSelected() {
  if (!signer) return;
  const ids = ownedIds.filter((id) => selected.has(id));
  if (!ids.length) { setMsg('stake-msg', 'Select cats to stake.', true); return; }
  setMsg('stake-msg', 'Staking…');
  try {
    if (!(await nft.isApprovedForAll(account, STAKING_ADDR))) {
      await (await nft.setApprovalForAll(STAKING_ADDR, true)).wait();
    }
    const tx = await staking.stake(ids);
    await tx.wait();
    setMsg('stake-msg', `Staked ${ids.length}.`, false);
    await refresh();
  } catch (e) { setMsg('stake-msg', 'Stake failed: ' + shortErr(e), true); }
}

async function unstakeSelected() {
  if (!signer) return;
  const ids = stakedIds.filter((id) => selected.has(id));
  if (!ids.length) { setMsg('stake-msg', 'Select staked cats to unstake.', true); return; }
  setMsg('stake-msg', 'Unstaking…');
  try {
    const tx = await staking.unstake(ids);
    await tx.wait();
    setMsg('stake-msg', `Unstaked ${ids.length}.`, false);
    await refresh();
  } catch (e) { setMsg('stake-msg', 'Unstake failed: ' + shortErr(e), true); }
}

async function claim() {
  if (!signer) return;
  setMsg('stake-msg', 'Claiming…');
  try {
    const tx = await staking.claim();
    await tx.wait();
    setMsg('stake-msg', 'Claimed NIP!', false);
    await refresh();
  } catch (e) { setMsg('stake-msg', 'Claim failed: ' + shortErr(e), true); }
}

// ---- add NIP token to wallet ----
async function addNip() {
  const addr = NIP_ADDR;
  const el = $('nip-msg');
  const showManual = () => {
    el.style.color = '';
    el.innerHTML = 'On Robinhood Chain, import this address:<br><code style="word-break:break-all;font-size:11px">' + addr + '</code><br><button id="copy-nip" class="btn ghost" style="margin-top:6px;padding:6px 10px;font-size:0.8rem">Copy address</button>';
    const cb = $('copy-nip');
    if (cb) cb.onclick = () => navigator.clipboard.writeText(addr).then(() => { cb.textContent = 'Copied!'; });
  };
  if (!window.ethereum) { showManual(); return; }
  try {
    await window.ethereum.request({
      method: 'wallet_watchAsset',
      params: { type: 'ERC20', options: { address: addr, symbol: 'NIP', decimals: 18 } },
    });
    el.style.color = 'var(--green)';
    el.textContent = '✅ $NIP added to your wallet!';
  } catch (e) {
    showManual();
  }
}

// ---- helpers ----
function shortErr(e) {
  const m = e.reason || e.shortMessage || e.message || String(e);
  return m.length > 120 ? m.slice(0, 120) + '…' : m;
}
function setMsg(id, text, isErr) {
  const el = $(id);
  el.textContent = text;
  el.className = 'msg ' + (isErr ? 'err' : 'ok');
}

// ---- wire up ----
$('connect').addEventListener('click', connect);
$('disconnect').addEventListener('click', disconnect);
$('stake-connect-btn').addEventListener('click', connect);
$('mint-btn').addEventListener('click', mint);
$('amt-minus').addEventListener('click', () => { amount = Math.max(1, amount - 1); $('amt').textContent = amount; updateCost(); });
$('amt-plus').addEventListener('click', () => { amount = Math.min(3, amount + 1); $('amt').textContent = amount; updateCost(); });
$('stake-sel').addEventListener('click', stakeSelected);
$('unstake-sel').addEventListener('click', unstakeSelected);
$('claim').addEventListener('click', claim);
$('add-nip').addEventListener('click', addNip);
$('stake-all').addEventListener('click', () => { selected = new Set(ownedIds); renderNFTs(new Set(stakedIds)); stakeSelected(); });
$('unstake-all').addEventListener('click', () => { selected = new Set(stakedIds); renderNFTs(new Set(stakedIds)); unstakeSelected(); });
$('show-more').addEventListener('click', showMore);

// load UPO proofs
fetch('./upo_proofs.json')
  .then((r) => r.json())
  .then((p) => { upoProofs = p; })
  .catch(() => { console.warn('no upo_proofs.json'); });

buildGrid();
initReadOnly();
updateStakeUI();
setInterval(async () => {
  if (signer) {
    try { $('pending').textContent = ethers.formatEther(await staking.pendingRewardsOf(account)); } catch (e) {}
  }
}, 5000);
