const secret = /-----BEGIN [A-Z ]*PRIVATE KEY-----|(?<![0-9a-f])(0x)?[0-9a-f]{64}(?![0-9a-f])|\b(sk_live_|AKIA|ghp_|github_pat_)\w{12,}|\b(api_?key|secret|private_?key|mnemonic)["']?\s*[:=]\s*["'][^"']{12,}["']/i;
export default {
  name: 'no-secrets',
  message:
    'Everything in this repo is public. Fix: `git rm --cached` the file or delete the line. Put app settings in the Vercel or Render dashboard, and the deploy key in `npx hardhat vars set DEPLOYER_KEY`. If a real key was ever committed, tell the owner to replace it: it stays in the git history.',
  check: ({ files, read }) =>
    files.flatMap((f) => {
      if (/(^|\/)\.env(\.|$)/.test(f)) return [`${f} is an env file.`];
      if (/(^|\/)package-lock\.json$|^checks\/gates\/no-secrets\.mjs$|\.(ico|png|jpg|svg|woff2?)$/.test(f)) return [];
      const line = (read(f) ?? '').split('\n').findIndex((l) => secret.test(l));
      return line < 0 ? [] : [`${f}:${line + 1} looks like a secret.`];
    }),
  bad: [
    { why: 'an env file', files: { 'backend/.env': 'PORT=5000' } },
    { why: 'a private key', files: { 'contracts/scripts/deploy.js': `const k = '0x${'ab'.repeat(32)}';` } },
    { why: 'an API key', files: { 'frontend/src/main.jsx': "const apiKey = 'q8Zr1mVw0pLk7Td3';" } },
  ],
  good: [{ why: 'a contract address is public', files: { 'frontend/src/a.jsx': "const A = '0x2E305262DDeb87f372BA6BA5C8Fb209ba012aBC3';" } }],
};
