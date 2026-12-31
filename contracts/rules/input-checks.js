const assert = require('node:assert/strict');
module.exports = {
  name: 'input-checks',
  fix: 'start the function with `require(<address> != address(0), "<what is wrong>")`, also where OpenZeppelin or a comparison would already stop it.',
  bad: ['BadUncheckedInput'],
  async check({ node, find }) {
    const missing = find(node, 'FunctionDefinition', (f) => ['public', 'external'].includes(f.visibility) && f.kind === 'function').flatMap((f) =>
      f.parameters.parameters
        .filter((p) => p.typeName.name === 'address')
        .filter((p) => !find(f, 'FunctionCall', (call) =>
          call.expression.name === 'require' && call.arguments[1]?.value &&
          find(call.arguments[0], 'BinaryOperation', (b) => b.operator === '!=' && find(b, 'Identifier', (i) => i.referencedDeclaration === p.id).length && find(b, 'Literal', (l) => l.value === '0').length).length).length)
        .map((p) => `${f.name}(${p.name})`));
    assert.deepEqual(missing, [], `no zero-address check with a message in: ${missing}`);
  },
};
