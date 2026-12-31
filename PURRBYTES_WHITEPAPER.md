# PurrBytes White Paper

**10,000 generative pixel cats, sealed in cans. Feed the byte.**

*Version 1.0 — December 2026*

---

## 1. Executive Summary

PurrBytes is a collection of **10,000 generative pixel cats** on **Robinhood Chain** (chain ID 4663), each sealed inside a can of premium wet cat food. Cats are minted as sealed, mystery cans; when the pantry sells out, every can cracks open at once to reveal the cat inside.

Holders stake their cats to earn **$NIP**, the protocol's native reward token, at a fixed rate of **10 NIP per cat per day**. The entire 50,000,000 NIP supply is committed to staking rewards — there is no team allocation, no investor allocation, and no premine.

- **Collection:** 10,000 cats (hard cap)
- **Mint price:** 0.00064 ETH per can
- **Max per wallet:** 3 cans
- **Reward:** 10 NIP per cat per day
- **$NIP supply:** 50,000,000 (hard cap)

---

## 2. Introduction

The NFT space is full of collections with no reason to exist beyond speculation. PurrBytes is built on a simple, transparent loop:

1. **Mint** a sealed can (you don't know which cat is inside yet).
2. **Stake** your cat.
3. **Earn** $NIP every day.
4. **Reveal** — when the pantry mints out, all 10,000 cans open at once.

The art is generative pixel cats; the token is a fixed-supply reward asset; the entire emissions schedule flows to stakers. No mystery allocation, no hidden unlocks, no team dumping.

PurrBytes is the feline companion to the **Urban Punk** ecosystem, and it shares the same reward model: **10 tokens per NFT per day**.

---

## 3. The Collection

### 3.1 The Art

Each PurrBytes cat is a **1,327 × 1,232** pixel-art image, generated from a layered trait system:

- **Background** (5 variants)
- **Skin** (7 variants)
- **Outerwear** (hoodies, shirts, etc.)
- **Face** (marks, masks, facial hair, mouth, nose, eyewear, neck)
- **Neck accessories** (chains, collars, bandanas, tags)
- **Headwear** (60+ hats, helms, and headpieces)

Every base layer is always present (100% coverage), and each cat carries exactly one mouth trait and no more than one pair of eyewear — rules enforced in the generator to keep every cat clean and readable.

### 3.2 Skin Rarity

| Skin | Count | Rarity |
| --- | --- | --- |
| Cream | 2,687 | Common |
| Grey | 2,193 | Common |
| Orange | 2,173 | Common |
| Brown | 1,473 | Uncommon |
| Black | 1,005 | Rare |
| Gold | 375 | Epic |
| Zombie | 94 | Legendary |

### 3.3 Grail Traits

The rarest traits in the collection (out of 10,000):

| Trait | Type | Count |
| --- | --- | --- |
| Exposed Brain | Headwear | 1 (1/1) |
| Lightning Bolt | Headwear | 3 |
| Devil Horns | Headwear | 3 |
| Flame | Headwear | 4 |
| Grill | Mouth | 8 |
| Diamond Gem | Headwear | 9 |
| Crown | Headwear | 15 |
| Fangs | Mouth | 22 |
| Diamond Collar | Neck | 41 |
| Gold Chain | Neck | 41 |

The single **Exposed Brain** cat is the 1/1 grail of the collection.

### 3.4 The Reveal

Minting produces a **sealed can** — a pre-reveal image. There are **23 distinct can designs**, and every token shows one of these mystery cans until reveal. Nobody knows which cat is in which can, which eliminates rare-trait sniping entirely.

When the pantry mints out (or the team triggers reveal), the collection's `reveal()` function flips every token to its real art in a single transaction. All art and metadata is pinned to **IPFS** (decentralized storage) and referenced on-chain.

---

## 4. Mint Mechanics

| Parameter | Value |
| --- | --- |
| Total supply | 10,000 |
| Mint price | 0.00064 ETH |
| Max per wallet | 3 cans |
| Chain | Robinhood Chain (4663) |
| Token standard | ERC-721 (Enumerable) |
| Mint status | Live |

### 4.1 Urban Punk Holder Perk

Holders of **Urban Punk Official (UPO)** NFTs — **839 addresses** at launch — mint their **first can free** via an on-chain Merkle whitelist. The proof is delivered client-side, and each address can claim the free can exactly once.

### 4.2 Payment

The mint is payable in ETH. Proceeds accumulate in the PurrBytes contract and are withdrawn by the owner via the contract's `withdraw()` function. The contract enforces exact payment (`msg.value == amount × price`), a per-wallet cap, and the total supply cap on-chain.

---

## 5. $NIP Token

$NIP is the reward token of the PurrBytes protocol.

| Parameter | Value |
| --- | --- |
| Name / Symbol | NIP / NIP |
| Standard | ERC-20 |
| Decimals | 18 |
| **Max supply** | **50,000,000 NIP** |
| Minting | Owner-only, capped at max supply |

$NIP has a **hard cap of 50,000,000 tokens** that can never be exceeded. Tokens are minted only to fund the staking reward pool. There is no public sale, no presale, and no way to mint NIP other than staking a cat.

---

## 6. Tokenomics & Distribution

### 6.1 Supply & Allocation

The entire 50,000,000 NIP supply is committed to **staking rewards**:

- **Staking rewards:** 100%
- **Team / investors / premine:** 0%

At deployment, the full supply was minted into the staking contract's reward pool. The only NIP outside the pool is NIP already earned and claimed by stakers.

### 6.2 Emission Rate

Staking pays a fixed **10 NIP per cat per day**, accruing in real time (per second) and claimable at any moment.

| Metric | Value |
| --- | --- |
| Per cat, per day | 10 NIP |
| Per cat, per year | 3,650 NIP |
| Per cat, per year (% of supply) | 0.0073% |
| Max daily emission (10,000 cats staked) | 100,000 NIP/day |
| Runway at full staking | ≈ 500 days |

Because emission is tied to how many cats are actually staked, the reward pool lasts longer at lower participation. The reward rate is owner-adjustable (capped at a safety maximum of 1,000,000 NIP/cat/day), and any rate change first accrues every staker at the old rate before switching.

### 6.3 Why This Design

- **No team premine** — the team earns NIP the same way everyone else does: by staking.
- **No investor unlocks** — there are no investor tokens to dump.
- **Real yield** — stakers are paid in the protocol's own token, and the entire supply is earmarked for them.
- **Transparent** — every number above is readable on-chain.

---

## 7. Staking & Rewards

Staking is custodial: when you stake, your cat is transferred to the staking contract and you accrue NIP continuously.

- **Stake:** select any cats in your wallet and stake them.
- **Earn:** 10 NIP per cat per day, accruing every second.
- **Claim:** withdraw your earned NIP at any time.
- **Unstake:** return your cats to your wallet at any time — rewards accrued up to that point are preserved.

Rewards are computed as `stakedCount × rate × elapsedSeconds / 86400`, so you earn proportionally for partial days. There is no lockup period and no penalty for unstaking.

---

## 8. Security & Verification

- **Verified source:** all three contracts are verified on **Sourcify** with an `exact_match` (creation + runtime bytecode), and propagate to Etherscan and Blockscout explorers.
- **Ownership:** contracts use **Ownable2Step**, so ownership transfers require a two-step confirmation — no accidental handover.
- **Reentrancy protection:** the mint, stake, and claim functions use **ReentrancyGuard**.
- **Emergency controls:** staking is **Pausable**; the owner can pause/unpause in an emergency.
- **Rescue functions:** owner can recover mistakenly-sent tokens/NFTs, but the staking contract refuses to move a staked PurrBytes cat or the reward token.

> **Note:** "verified" means the deployed bytecode matches the published source — it is not a formal security audit. As with all on-chain assets, review the code yourself (linked below) before committing funds.

---

## 9. Legal & Licensing

- **Licensor:** Nio Rio, LLC.
- **Creator:** CryptoBroNYC.ETH — [x.com/CryptoBroNYC](https://x.com/CryptoBroNYC)
- **Royalty:** 5% creator fee, payable to the owner wallet.
- **IP terms:** see `PURRBYTES_LICENSE_TERMS.md` in the repository and the License Terms page on the site.

---

## 10. Contract Addresses

| Contract | Address |
| --- | --- |
| PurrBytes (ERC-721) | `0x9002dD8fA5262585FaaF2586318D1e3c738575b4` |
| NIP (ERC-20) | `0xb2EdC483fcA32d5cC76aB56B3bc42aF615652271` |
| Staking | `0x4696e7Adc9a1b8C0143f38df52396729c245728f` |
| Owner / deployer | `0xC6D1c9603757006A57F211E0C6c6Ab8c57D35835` |

**Links**

- Site: https://purrbytes.xyz
- OpenSea: https://opensea.io/collection/purrbytes
- Explorer: https://robinhoodchain.blockscout.com
- Repository: https://github.com/nio-rio/purrbytes

---

## 11. How to Get Started

1. **Connect** your wallet and switch to Robinhood Chain.
2. **Mint** a can (0.00064 ETH, max 3 per wallet — UPO holders get one free).
3. **Add $NIP** to your wallet (one-tap button on the site).
4. **Stake** your cats in the Feeding Time section.
5. **Claim** your NIP whenever you like.
6. **Hold** until the pantry mints out and the reveal cracks every can open.

---

## 12. Disclaimer

Nothing in this document is financial advice. PurrBytes and $NIP are digital collectibles and protocol reward tokens; their value can go to zero. Cryptocurrency and NFT markets are volatile and speculative. Always do your own research, verify the contracts on-chain, and never risk funds you cannot afford to lose.

---

*PurrBytes™ — digital cat food. Do not attempt to eat your NFT. The gas fees are brutal.*
