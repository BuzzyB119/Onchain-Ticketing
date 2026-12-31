# Onchain-Ticketing

Before you ask me to decide, check design-principles, project-goals and empirical-research. If they answer it, decide and name the line you used. If they don't, ask me once and add my answer to the right file in the same commit.

- What a machine can check is not written here. Run `npm run setup` once and `npm run check` before every commit. Each red check says how to fix it.
- Before you design something, look at the file names in `checks/lint`, `checks/gates` and `contracts/rules`: each one is a decision I already made, with the reason inside.
- Never weaken, skip or delete a check to get to green. If you think a check is wrong, ask me.
- When I give you a new rule that a machine can check, add a check with a bad and a good example, not a line of text.
