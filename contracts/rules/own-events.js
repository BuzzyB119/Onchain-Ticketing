const assert = require('node:assert/strict');
module.exports = {
  name: 'own-events',
  fix: "add an `event` for it and `emit` it in the function, also where OpenZeppelin already emits one like Transfer. The constructor counts too.",
  bad: ['BadSilentMint'],
  async check({ node, find }) {
    const changes = find(node, 'FunctionDefinition', (f) => (f.kind === 'constructor' || ['public', 'external'].includes(f.visibility)) && !['view', 'pure'].includes(f.stateMutability) && f.body?.statements.length);
    const silent = changes.filter((f) => !find(f, 'EmitStatement').length).map((f) => f.name || 'constructor');
    assert.deepEqual(silent, [], `no event of its own in: ${silent}`);
  },
};
