---
name: design-principles
description: How we choose between two good options in this repo. Use before asking the owner any "should we do A or B" question about the contract, payments, wallets, addresses, dependencies, hosting or data, and before adding anything nobody asked for.
---

# Design principles

If two lines conflict, T1 wins. Name the line you used, for example "T3".

## Tradeoffs
- **T1** We pick the safer option over the convenient one wherever money, keys or contract addresses are involved, because we judge risk as if already in production, even on testnet. Except when none of those is touched: then pick the simplest.
- **T2** We pick one contract per event over one for all events, because a mistake in one can't touch another. No exception yet.
- **T3** We pick minting from the buyer's wallet over minting from a server, because the server then holds no keys and Coinbase's API is restricted in Nigeria. Except for cancel and withdraw, which the owner's wallet signs.
- **T4** We pick contract addresses in the frontend code over addresses from the backend, because a hacked backend must not redirect payments. Except for display data (name, date, place, description), which stays in the backend.
- **T5** We pick holding ticket money in the contract until the event over early payout, because buyers shouldn't have to trust us for refunds. Except when the event is cancelled: then buyers claim their own refund.
- **T6** We pick Hardhat tests and a deploy script over Remix, because a deployed contract can't be patched. No exception, testnet included.
- **T7** We pick plain ethers and wagmi over an SDK that needs an API key, because the key may not work where we are. Except for SDK parts that work without one.
- **T8** We pick a fixed event list in `backend/server.js` over a database, because this is an MVP. Except when someone else has to add events: then ask.

## Defaults
- **D1** Contracts use OpenZeppelin, one exact compiler version, and `_mint`, not `_safeMint` (reentrancy).
- **D2** The contract uses `Ownable2Step`: a transfer to a wrong address would lock the money. Fix compile errors; don't fall back to `Ownable`.
- **D3** The contract emits its own event on deployment and every change, and checks inputs with its own message, even where OpenZeppelin does.
- **D4** Do the smallest change that solves the task. Keep React, Vite, Tailwind, Express and Solidity.
- **D5** Dependencies no code uses yet start on the current major. Check that they install together.
- **D6** Pages and widgets go in `frontend/src/components/`, not in `frontend/src/`.
- **D7** Every contract change comes with a Hardhat test.
- **D8** An action that can't work now is disabled and the page says why. A failed purchase tells the buyer; details go to the console.

## Never (and how a machine catches it)
- **N1** A ticket minted without full payment. *Hardhat test: underpaid `mint` reverts.*
- **N2** The owner withdrawing before the event date or after cancelling. *Hardhat test: both revert.*
- **N3** A cancelled event where a buyer gets no refund, or gets it twice. *Hardhat test: first claim pays, second reverts.*
- **N4** A contract deployed with failing tests. *The deploy script runs `npx hardhat test` first and stops if it fails.*
- **N5** A private key or API key in the repo. *CI runs gitleaks, and fails if `git ls-files | grep -E '(^|/)\.env$'` prints anything.*
- **N6** A signing key on the backend. *CI fails if `grep -rnE 'PRIVATE_KEY|Wallet\(' backend --include=*.js` finds anything.*
- **N7** A payment address from the backend. *CI fails if `grep -rnE '0x[0-9a-fA-F]{40}' backend --include=*.js` finds anything.*

## OPEN (not decided, ask once)
- Can tickets be resold? Today they can be transferred, which affects who gets a refund.
- Is the price in ETH or dollars? Is there a seat limit? What happens to the money if the owner disappears or an event is postponed?
