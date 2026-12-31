const isContract = (f) => /^contracts\/.*\.sol$/.test(f) && !f.startsWith('contracts/test/');
export default {
  name: 'contract-change-has-test',
  message: "A deployed contract can't be patched, so every contract change comes with a test. Fix: add or change a test in contracts/test/ or a rule in contracts/rules/ that fails without your change.",
  check: ({ changed }) =>
    changed.some((f) => /^contracts\/(test|rules)\/.*\.js$/.test(f)) ? [] : changed.filter(isContract).map((f) => `${f} changed, but no contract test did.`),
  bad: [{ why: 'only the contract changed', files: { 'contracts/TicketNFT.sol': 'new' }, base: { 'contracts/TicketNFT.sol': 'old' } }],
  good: [
    { why: 'a test changed too', files: { 'contracts/TicketNFT.sol': 'new', 'contracts/test/ticket.test.js': 'new' }, base: { 'contracts/TicketNFT.sol': 'old' } },
    { why: 'no contract changed', files: { 'README.md': 'new' } },
  ],
};
