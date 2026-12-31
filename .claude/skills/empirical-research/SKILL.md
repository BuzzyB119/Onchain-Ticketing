---
name: empirical-research
description: How to settle a question of fact with a small experiment instead of asking or guessing. Use when you are about to write "should work", when picking a library, version or contract pattern, when docs and code disagree, or when a bug's cause is not proven.
---

# Empirical research

For questions of fact. If the question is what we want, use design-principles or project-goals.

## 1. Write the idea as a sentence that can turn out false
- Good: "A wallet that is not the owner can mint a ticket."
- Bad: "Minting could be improved."
- Write down what you would see if it is false, before you run anything.

## 2. Read the source first
In this order: the code in this repo, the installed version in `node_modules`, then the official docs. No blog posts, no memory.
- Contracts: OpenZeppelin source and docs.openzeppelin.com, docs.soliditylang.org
- Chain: docs.base.org
- Wallet and calls: wagmi.sh, viem.sh, docs.ethers.org
- Contract tests: hardhat.org

If the source already answers it, stop here and quote the file or page.

## 3. Build the smallest thing that could prove it wrong
- One hour at most. If time runs out, the verdict is "ask me", with what you know so far.
- Use a local chain and throwaway accounts. Never a real key, real ETH or a deployed event contract.
- Test the case that should fail as well as the one that should work.
- Work outside the repo or on a throwaway branch. Keep only the test if it is worth keeping.

## 4. Write what you saw, then one verdict
```
Idea:    A wallet that is not the owner can mint a ticket.
Source:  contracts/TicketNFT.sol, mint() is onlyOwner
Test:    local chain, one mint from the owner, one from a buyer
Saw:     owner OK, buyer reverted with OwnableUnauthorizedAccount
Verdict: drop it (the idea is false, the buy page can't work today)
```
Paste the real output. If you didn't run it, write "not run".

- **Build it**: the test could have failed and didn't, and no line in design-principles forbids it.
- **Drop it**: the test failed, or it conflicts with a higher goal.
- **Ask me**: it needs real money, a key or a launch, the result is unclear, or it touches an OPEN line.

## OPEN (not decided, ask once)
- Nothing yet.
