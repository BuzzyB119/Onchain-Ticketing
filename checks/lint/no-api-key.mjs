export default {
  name: 'no-api-key',
  files: /^frontend\/src\//,
  message:
    "Don't use an SDK feature that needs an API key: Coinbase's API is restricted in Nigeria, and a key in the frontend is public. Fix: remove the key and do it with plain ethers or wagmi. SDK parts that work without a key are fine.",
  create: (report) => {
    const key = /api_?key/i;
    return {
      JSXAttribute: (n) => key.test(n.name.name) && report(n),
      Property: (n) => key.test(n.key.name ?? n.key.value) && report(n),
      MemberExpression: (n) => key.test(n.property.name ?? n.property.value) && report(n),
    };
  },
  bad: [
    { file: 'frontend/src/main.jsx', code: 'export default () => <OnchainKitProvider apiKey="" chain={baseSepolia} />;' },
    { file: 'frontend/src/main.jsx', code: 'setup({ key: import.meta.env.VITE_COINBASE_API_KEY });' },
  ],
  good: [{ file: 'frontend/src/components/WalletConnect.jsx', code: "import { ConnectWallet } from '@coinbase/onchainkit/wallet';\nexport default () => <ConnectWallet />;" }],
};
