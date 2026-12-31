---
name: empirical-research
description: How to settle a question of fact with a small experiment instead of asking or guessing. Use when you are about to write "should work", when picking a library, version or contract pattern, when docs and code disagree, or when a bug's cause is not proven.
---

# Empirical research

1. **Write the idea as a sentence that can turn out false**, and what you would see if it is. "A wallet that is not the owner can mint a ticket", not "minting could be improved".
2. **Read the source first**: this repo, then the installed version in `node_modules`, then the official docs. No blog posts, no memory. If that answers it, stop and quote it.
3. **Build the smallest thing that could prove it wrong**, in one hour at most, outside the repo or on a throwaway branch. Test the case that should fail too. Use a local chain and throwaway accounts, never a real key, real ETH or a live event contract.
4. **Write what you saw, then one verdict.** Paste the real output. If you didn't run it, write "not run".
   - **Build it**: the test could have failed and didn't.
   - **Drop it**: the test failed, or it conflicts with a higher goal or a check.
   - **Ask me**: it needs real money, a key or a launch, it touches an OPEN line, the result is unclear, or the hour is up.
