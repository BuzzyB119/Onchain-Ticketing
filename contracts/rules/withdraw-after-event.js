const assert = require('node:assert/strict');
module.exports = {
  name: 'withdraw-after-event',
  fix: "in `withdraw()`, require that `block.timestamp >= eventDate` and that the event is not cancelled. Buyers' money stays in the contract until the event.",
  bad: ['BadEarlyWithdraw', 'BadWithdrawAfterCancel'],
  async check({ deploy, owner, buyer, other, reverted, PRICE }) {
    let c = await deploy();
    assert.ok(c.interface.getFunction('withdraw'), 'there is no withdraw()');
    await c.buy(buyer);
    await c.at(-1n);
    assert.ok(await reverted(() => c.withdraw({ gasLimit: 200000 })), 'the owner can withdraw one second before the event');
    await c.at(0n);
    assert.ok(await reverted(() => c.connect(other).withdraw({ gasLimit: 200000 })), 'someone other than the owner can withdraw');
    assert.equal(await reverted(() => c.connect(owner).withdraw()), null, "the owner can't withdraw once the event has started");
    assert.equal(await c.held(), 0n, 'money is stuck after the withdrawal');
    c = await deploy();
    await c.buy(buyer);
    await (await c.cancel()).wait();
    await c.at(10n);
    assert.ok(await reverted(() => c.withdraw({ gasLimit: 200000 })), 'the owner can withdraw after cancelling');
    assert.equal(await c.held(), PRICE, 'the refund money is gone');
  },
};
