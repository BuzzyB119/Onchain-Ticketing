export default {
  name: 'purchase-wired',
  files: /^frontend\/src\//,
  message:
    'Buying goes through frontend/src/purchase.js, where the tests cover it. Fix: call `buyTickets(...)` instead of `.mint(...)`, and take `disabled`, the label and the hint of the buy button from `buyButton(...)`.',
  create: (report, path) => {
    if (path === 'frontend/src/purchase.js') return {};
    const page = path === 'frontend/src/components/TicketPurchase.jsx';
    const used = new Set();
    return {
      CallExpression: (n) => {
        if (n.callee.property?.name === 'mint') report(n);
        used.add(n.callee.name);
      },
      MemberExpression: (n) => n.object.name === 'button' && used.add(`button.${n.property.name}`),
      'Program:exit': (n) => {
        const missing = ['buyTickets', 'buyButton', 'button.disabled', 'button.label', 'button.hint'].filter((x) => page && !used.has(x));
        if (missing.length) report(n, `The buy page doesn't use ${missing.join(', ')}.`);
      },
    };
  },
  bad: [
    { file: 'frontend/src/components/EventList.jsx', code: 'const go = async () => { await contract.mint(address); };' },
    { file: 'frontend/src/components/TicketPurchase.jsx', code: 'export default () => <button onClick={() => buyTickets({})}>Buy</button>;' },
  ],
  good: [
    {
      file: 'frontend/src/components/TicketPurchase.jsx',
      code: 'export default () => { const button = buyButton({}); return <button disabled={button.disabled} onClick={() => buyTickets({})}>{button.label}{button.hint}</button>; };',
    },
  ],
};
