export default {
  name: 'pages-in-components',
  files: /^frontend\/src\/[^/]+\.jsx$/,
  message: 'Pages and widgets belong in frontend/src/components/. Fix: `git mv` this file there and update its import in App.jsx.',
  create: (report, path) => (/\/(App|main)\.jsx$/.test(path) ? {} : { Program: (n) => report(n) }),
  bad: [{ file: 'frontend/src/TicketPurchase.jsx', code: 'export default () => <p>Buy</p>;' }],
  good: [
    { file: 'frontend/src/components/TicketPurchase.jsx', code: 'export default () => <p>Buy</p>;' },
    { file: 'frontend/src/App.jsx', code: 'export default () => <p>App</p>;' },
  ],
};
