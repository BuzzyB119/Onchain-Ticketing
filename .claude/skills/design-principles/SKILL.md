---
name: design-principles
description: How we choose between two good options in this repo. Use before asking the owner any "should we do A or B" question about the contract, payments, wallets, addresses, dependencies, hosting or data, and before adding anything nobody asked for.
---

# Design principles

- **Safety**: we pick the safer option over the convenient one wherever money, keys or contract addresses are involved, because we judge risk as if already in production, even on testnet. If none of those is touched, pick the simplest.
- **Smallest change**: do the smallest change that solves the task.

If they conflict, Safety wins.

## OPEN (not decided, ask once)
- Can tickets be resold? Today they can be transferred, which affects who gets a refund.
- Is the price in ETH or dollars? Is an overpayment refused or kept? Is there a seat limit?
- Until when can the owner cancel? What happens to the money if the owner disappears or an event is postponed?
