# PurrBytes 🐱🥫

10,000 generative pixel cats sealed in cans of premium wet cat food, on Robinhood Chain.

- **Site:** https://purrbytes.xyz
- **Mint:** 0.00064 ETH / can · max 3 per wallet · UPO holders get 1 free
- **Chain:** Robinhood Chain (chain ID 4663)
- **Collection:** OpenSea — [PurrBytes](https://opensea.io/collection/purrbytes)

## Contracts (mainnet, verified on Sourcify)

| Contract | Address |
| --- | --- |
| PurrBytes (ERC-721 NFT) | `0x9002dD8fA5262585FaaF2586318D1e3c738575b4` |
| NIP (ERC-20 reward token) | `0xb2EdC483fcA32d5cC76aB56B3bc42aF615652271` |
| Staking | `0x4696e7Adc9a1b8C0143f38df52396729c245728f` |

## Mechanics

- **Pre-reveal** — every can is sealed; when the pantry mints out (10,000), all cans crack open at once to reveal the cat inside.
- **Staking** — stake your cats to earn **10 NIP per cat per day**.
- **UPO perk** — Urban Punk Official holders mint their first can free (Merkle whitelist).
- **Royalty** — 5% to `0xC6D1c9603757006A57F211E0C6c6Ab8c57D35835`.

## Layout

- `contracts/` — Solidity: `PurrBytes.sol` (ERC-721), `NipToken.sol` (ERC-20), `PurrBytesStaking.sol`
- `scripts/` — deploy, merkle generation, Sourcify verification
- `test/` — Hardhat tests (mint + staking)
- `frontend/` — static mint/stake site (Netlify)

## Local dev

```bash
npm install
npx hardhat test
npx hardhat run scripts/deploy.js --network robinhood
```

See `PURRBYTES_LICENSE_TERMS.md` for the IP license (Licensor: Nio Rio, llc.).
