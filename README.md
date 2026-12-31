# Onchain-Ticketing

# Ticketing Platform

A blockchain-based ticketing platform MVP using Base Sepolia.

## Features
- Browse events
- Purchase tickets with BaseETH
- Mint secure NFT tickets
- Wallet connection via Wagmi/MetaMask

## Setup
1. Deploy frontend on Vercel (root: `frontend`).
2. Deploy backend on Render (root: `backend`).
3. Deploy `TicketNFT.sol` on Base Sepolia: save your key once with `npx hardhat vars set DEPLOYER_KEY` in `contracts`, then run `npx hardhat run scripts/deploy.js --network baseSepolia`. It refuses until every contract test passes.
4. Note: Uses wallet-based minting due to Coinbase API restrictions in Nigeria.

## Tech Stack
- Frontend: React, Vite, Tailwind CSS, Ethers.js, Wagmi
- Backend: Node.js, Express
- Blockchain: Solidity (0.8.26), Base Sepolia

## Troubleshooting
- Ensure `TicketPurchase.jsx` is in `frontend/src/components/` and imported correctly in `App.jsx`.
- Add `"ethers": "^6.13.0"` to `frontend/package.json`.
- Disable non-MetaMask wallet extensions to avoid `window.ethereum` conflicts.

## Checks
Run `npm run setup` once, then `npm run check` before every commit. A red check says how to fix it.
