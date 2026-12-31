const assert = require('node:assert/strict');
module.exports = {
  name: 'refund-once',
  fix: 'only the owner can `cancel()`, and not once the event has started or the money is withdrawn. In `claimRefund(uint256 tokenId)`, require that the event is cancelled, burn or mark the ticket first, then send the full price back to the buyer and revert if sending fails.',
  bad: ['BadNoRefund', 'BadDoubleRefund', 'BadAnyoneCancels', 'BadCancelAfterWithdraw', 'BadLostRefund', 'BadReentrantRefund'],
  async check({ deploy, trickyBuyer, buyer, other, reverted, PRICE }) {
    let c = await deploy();
    assert.ok(c.interface.getFunction('claimRefund'), 'there is no claimRefund()');
    const gas = { gasLimit: 400000 };
    const claim = (who, id) => reverted(() => c.connect(who).claimRefund(id, gas));
    await c.buy(buyer);
    await c.buy(other);
    assert.ok(await claim(buyer, 1n), 'a refund was paid before the event was cancelled');
    assert.ok(await reverted(() => c.connect(other).cancel(gas)), 'someone other than the owner can cancel');
    await (await c.cancel()).wait();
    assert.ok(await claim(other, 1n), "someone can claim another buyer's refund");
    assert.equal(await claim(buyer, 1n), null, "the buyer can't claim the refund");
    assert.equal(await c.held(), PRICE, 'the buyer did not get the full price back');
    assert.ok(await claim(buyer, 1n), 'the same ticket was refunded twice');
    assert.equal(await claim(other, 2n), null, "the second buyer can't claim the refund");
    assert.equal(await c.held(), 0n, 'money is stuck after the refunds');

    for (const again of [false, true]) {
      c = await deploy();
      const tricky = await trickyBuyer(again);
      await c.buy(buyer);
      await (await tricky.buy(c, { value: PRICE })).wait();
      await (await c.cancel()).wait();
      await reverted(() => tricky.claim(c, 2n, gas));
      if (again) assert.ok((await c.held()) >= PRICE, 'a buyer got two refunds by asking again while being paid');
      else assert.equal(await reverted(async () => ({ wait: () => c.ownerOf(2n) })), null, 'the refund payment failed, but the ticket is gone');
    }

    c = await deploy();
    await c.buy(buyer);
    await c.at(1n);
    await (await c.withdraw()).wait();
    assert.ok(await reverted(() => c.cancel(gas)), 'the owner can withdraw and then cancel, which leaves no money for refunds');
  },
};
