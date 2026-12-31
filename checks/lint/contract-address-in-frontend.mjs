export default {
  name: 'contract-address-in-frontend',
  files: /^(backend|frontend\/src)\//,
  message:
    'Contract addresses live in the frontend code, never in the backend: a hacked backend must not be able to redirect payments. Fix: put the address in an UPPER_CASE constant in frontend/src and pass that to `new Contract(...)`. Name, date, place and description stay in the backend.',
  create: (report, path) => {
    if (path.startsWith('backend/')) {
      return {
        Literal: (n) => /0x[0-9a-f]{40}(?![0-9a-f])/i.test(String(n.value)) && report(n),
        TemplateElement: (n) => /0x[0-9a-f]{40}(?![0-9a-f])/i.test(n.value.raw) && report(n),
        Property: (n) => /(contract|payment|ticket|nft)_?address/i.test(n.key.name ?? n.key.value) && report(n),
      };
    }
    const constant = (n) => (n?.type === 'MemberExpression' ? constant(n.object) : n?.type === 'Identifier' && /^[A-Z][A-Z0-9_]*$/.test(n.name));
    return {
      NewExpression: (n) => (n.callee.property?.name ?? n.callee.name) === 'Contract' && !constant(n.arguments[0]) && report(n),
    };
  },
  bad: [
    { file: 'backend/server.js', code: "const events = [{ id: 1, pay: '0x2E305262DDeb87f372BA6BA5C8Fb209ba012aBC3' }];" },
    { file: 'backend/server.js', code: 'const event = { contractAddress: process.env.ADDRESS };' },
    { file: 'frontend/src/components/TicketPurchase.jsx', code: 'const c = new ethers.Contract(event.contractAddress, ABI, signer);' },
  ],
  good: [
    { file: 'frontend/src/components/TicketPurchase.jsx', code: 'const c = new ethers.Contract(TICKET_CONTRACTS[id], ABI, signer);' },
    { file: 'backend/server.js', code: "const events = [{ id: 1, name: 'Concert A', location: 'New York' }];" },
  ],
};
