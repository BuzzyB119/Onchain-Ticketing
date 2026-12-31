export default {
  name: 'no-mainnet',
  files: /^(frontend\/src\/|contracts\/(hardhat\.config|scripts\/))/,
  message:
    'Only Base Sepolia for now: mainnet comes after goals 1 to 3 in project-goals are done, and only the owner can say yes. Fix: use baseSepolia (chain id 84532). If the goals are done, ask the owner.',
  create: (report) => ({
    ImportDeclaration: (n) =>
      /^(wagmi|viem)\/chains$/.test(n.source.value) &&
      n.specifiers.some((s) => (s.imported?.name ?? '*') !== 'baseSepolia') &&
      report(n),
    Literal: (n) => (n.value === 8453 || /mainnet/i.test(String(n.value))) && report(n),
  }),
  bad: [
    { file: 'frontend/src/main.jsx', code: "import { base, baseSepolia } from 'wagmi/chains';" },
    { file: 'contracts/hardhat.config.js', code: "module.exports = { networks: { base: { url: 'https://mainnet.base.org' } } };" },
    { file: 'contracts/hardhat.config.js', code: 'module.exports = { networks: { live: { chainId: 8453 } } };' },
  ],
  good: [{ file: 'frontend/src/main.jsx', code: "import { baseSepolia } from 'wagmi/chains';" }],
};
