const assert = require('node:assert/strict');
module.exports = {
  name: 'refund-once',
  fix: 'in `claimRefund(uint256 tokenId)`, require that the event is cancelled, burn or mark the ticket first, then send the full price back to the buyer.',
  bad: ['BadNoRefund', 'BadDoubleRefund'],
  async check({ deploy, buyer, other, reverted, PRICE }) {
    const c = await deploy();
    assert.ok(c.interface.getFunction('claimRefund'), 'there is no claimRefund()');
    await c.buy(buyer);
    await c.buy(other);
    const claim = (who, id) => reverted(() => c.connect(who).claimRefund(id, { gasLimit: 200000 }));
    assert.ok(await claim(buyer, 1n), 'a refund was paid before the event was cancelled');
    await (await c.cancel()).wait();
    assert.ok(await claim(other, 1n), "someone can claim another buyer's refund");
    assert.equal(await claim(buyer, 1n), null, "the buyer can't claim the refund");
    assert.equal(await c.held(), PRICE, 'the buyer did not get the full price back');
    assert.ok(await claim(buyer, 1n), 'the same ticket was refunded twice');
    assert.equal(await claim(other, 2n), null, "the second buyer can't claim the refund");
    assert.equal(await c.held(), 0n, 'money is stuck after the refunds');
  },
};
