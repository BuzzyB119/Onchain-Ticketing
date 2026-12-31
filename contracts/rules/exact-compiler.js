const assert = require('node:assert/strict');
module.exports = {
  name: 'exact-compiler',
  fix: 'write `pragma solidity 0.8.26;` without ^ or >=, the same version as in hardhat.config.js, so that every event contract is compiled the same way.',
  bad: ['BadLooseCompiler'],
  async check({ file, find }) {
    const { version } = require('../hardhat.config').solidity;
    const pragma = find(file, 'PragmaDirective')[0].literals.slice(1).join('');
    assert.equal(pragma, version, `the pragma is "${pragma}", expected exactly "${version}"`);
  },
};
