---
name: project-goals
description: What this project is trying to reach, in order, with the command and number for each goal. Use when choosing what to work on next, when two goals conflict, when judging if work is done, or before building a feature nobody asked for.
---

# Project goals

When two goals fight, the upper one wins. Showing a demo sooner is never a reason to skip goal 1.
Numbers are from 2026-12-31. Run the command again before you rely on one, and update it here.

1. **Buyers' money can't be lost or stuck**
   - Command: `cd contracts && STRICT=1 npx hardhat test`
   - Today: **3 failing** (`paid-mint`, `withdraw-after-event`, `refund-once`). Done: 0 failing.
2. **A buyer can complete a purchase on Base Sepolia**
   - Command: one real purchase from a wallet that is not the owner.
   - Today: **0 of 1**, the live contract only lets the owner mint. Done: 1 of 1, with the price paid.
3. **The site is styled and works on a phone**
   - Command: `cd frontend && npm install && npm run build && cat dist/assets/*.css | grep -c min-h-screen`
   - Today: **0**, Tailwind is not installed. Done: 1 or more, and no sideways scrolling at 375 px on all three pages (not measured yet).
4. **Launch on Base mainnet**
   - Command: `grep -cw base frontend/src/main.jsx`
   - Today: **0**. Done: 1 or more, after goals 1 to 3. Only the owner says yes to the launch.

## OPEN (not decided, ask once)
- Is there a date for the mainnet launch?
- Does the contract need an outside audit before mainnet?
