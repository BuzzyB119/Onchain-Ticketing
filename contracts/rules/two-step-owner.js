const assert = require('node:assert/strict');
module.exports = {
  name: 'two-step-owner',
  fix: 'inherit `Ownable2Step` and call `Ownable(msg.sender)` in the constructor. With plain Ownable, a transfer to a wrong address locks the money for good. If it does not compile, fix the error, do not go back to Ownable.',
  bad: ['BadOwnable'],
  async check({ deploy, owner, other }) {
    const c = await deploy();
    await (await c.transferOwnership(other)).wait();
    assert.equal(await c.owner(), await owner.getAddress(), 'a new owner takes over without accepting');
    await (await c.connect(other).acceptOwnership()).wait();
    assert.equal(await c.owner(), await other.getAddress(), "the new owner can't accept");
  },
};
