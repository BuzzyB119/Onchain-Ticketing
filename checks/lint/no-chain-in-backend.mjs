import { onImport } from '../imports.mjs';
export default {
  name: 'no-chain-in-backend',
  files: /^backend\//,
  message:
    "The backend never signs, mints or holds a key: if it is hacked, buyers' money must be out of reach. Fix: do this from the wallet in the frontend. Buyers mint, the owner's wallet cancels and withdraws.",
  create: (report) => ({
    ...onImport((n, name) => /^(ethers|viem|wagmi|web3|hardhat|@coinbase\/|@openzeppelin\/)/.test(name) && report(n)),
    Identifier: (n) => /private_?key|mnemonic|seed_?phrase/i.test(n.name) && report(n),
  }),
  bad: [
    { file: 'backend/server.js', code: "const { ethers } = require('ethers');" },
    { file: 'backend/mint.mjs', code: "import { createWalletClient } from 'viem';" },
    { file: 'backend/server.js', code: 'const signer = load(process.env.PRIVATE_KEY);' },
  ],
  good: [{ file: 'backend/server.js', code: "const express = require('express');" }],
};
