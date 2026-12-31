---
name: project-goals
description: What this project is trying to reach, in order, with the command and number for each goal, and what we are not building. Use when choosing what to work on next, when two goals conflict, when judging if work is done, or before building a feature nobody asked for.
---

# Project goals

When two goals fight, the upper one wins. Showing a demo sooner is never a reason to skip goal 1.
Numbers were measured on 2026-12-31. Run the command again before you rely on one, and update it here.

## 1. Buyers' money can't be lost or stuck
- Command: `cd contracts && npm install && npx hardhat test`
- Today: **0 tests**. `npm install` fails: `@nomiclabs/hardhat-ethers` wants ethers 5, we ask for 6.
- Done: install works, 0 tests fail, and N1, N2 and N3 from design-principles each have at least 1 passing test.

## 2. A buyer can complete a purchase on Base Sepolia
- Command: `cd contracts && npx hardhat test --grep "buyer"` (the tests don't exist yet), then one real purchase on Base Sepolia from a wallet that is not the owner.
- Today: **0 of 1** buyer mints work. Checked once on a local chain: the buyer's `mint` reverts with `OwnableUnauthorizedAccount`. The deployed contract rejects a simulated buyer the same way.
- Done: 1 of 1 on the local chain and 1 of 1 on Base Sepolia, with the price paid.

## 3. The site is styled and works on a phone
- Command: `cd frontend && npm install && npm run build && cat dist/assets/*.css | grep -c min-h-screen`
- Today: **0**. Tailwind is not in `package.json`, so the whole CSS file is 91 bytes.
- Done: 1 or more, and no sideways scrolling at 375 px wide on all three pages (phone: not measured yet).

## 4. Launch on Base mainnet
- Command: `grep -cw base frontend/src/main.jsx`
- Today: **0** (only `baseSepolia` is configured).
- Done: 1 or more, after goals 1 to 3 are done. The owner says yes to the launch; an agent never does.

## What we are not doing
- No minting from the backend and no owner key on a server.
- No single contract that holds every event.
- No contract addresses served by the backend.
- No deploys through Remix.
- No mainnet before goals 1 to 3 are done.
- No database for events.
- No SDK feature that needs a Coinbase API key.

## OPEN (not decided, ask once)
- Is there a date for the mainnet launch?
- Does the contract need an outside audit before mainnet?
