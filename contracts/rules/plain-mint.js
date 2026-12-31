const assert = require('node:assert/strict');
module.exports = {
  name: 'plain-mint',
  fix: 'call `_mint` instead of `_safeMint`. `_safeMint` runs code of the receiver in the middle of the mint, which opens the door to reentrancy.',
  bad: ['BadSafeMint'],
  async check({ node, find }) {
    assert.equal(find(node, 'Identifier', (n) => n.name === '_safeMint').length, 0, 'it uses _safeMint');
  },
};
