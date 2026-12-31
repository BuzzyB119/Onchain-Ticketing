const assert = require('node:assert/strict');
module.exports = {
  name: 'withdraw-after-event',
  fix: "in `withdraw()`, use onlyOwner and require that `block.timestamp >= eventDate` and that the event is not cancelled. Buyers' money stays in the contract until the event.",
  bad: ['BadEarlyWithdraw', 'BadLateByOne', 'BadWithdrawAfterCancel'],
  async check({ deploy, buyer, other, reverted, PRICE }) {
    let c = await deploy();
    assert.ok(c.interface.getFunction('withdraw'), 'there is no withdraw()');
    const withdraw = (who) => reverted(() => (who ? c.connect(who) : c).withdraw({ gasLimit: 200000 }));
    await c.buy(buyer);
    await c.at(-1n);
    assert.ok(await withdraw(), 'the owner can withdraw one second before the event');
    await c.at(0n);
    assert.equal(await withdraw(), null, "the owner can't withdraw at the event time");
    assert.equal(await c.held(), 0n, 'money is stuck after the withdrawal');
    c = await deploy();
    await c.buy(buyer);
    await c.at(1n);
    assert.ok(await withdraw(other), 'someone other than the owner can withdraw');
    c = await deploy();
    await c.buy(buyer);
    await (await c.cancel()).wait();
    await c.at(10n);
    assert.ok(await withdraw(), 'the owner can withdraw after cancelling');
    assert.equal(await c.held(), PRICE, 'the refund money is gone');
  },
};
