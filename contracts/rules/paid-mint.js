const assert = require('node:assert/strict');
module.exports = {
  name: 'paid-mint',
  fix: 'make `mint(address to)` public and payable, without onlyOwner, with `constructor(uint256 price, uint256 eventDate)`, and revert when `msg.value` is below the price in wei or the event is cancelled.',
  bad: ['BadFreeMint', 'BadOwnerOnlyMint', 'BadSaleAfterCancel'],
  async check({ deploy, buyer, reverted, PRICE }) {
    const c = await deploy();
    assert.ok(c.interface.getFunction('mint')?.payable, "mint can't take a payment");
    const to = await buyer.getAddress();
    const mint = (value) => reverted(() => c.connect(buyer).mint(to, { value }));
    assert.equal(await mint(PRICE), null, "a buyer who pays the price can't mint");
    assert.equal(await c.balanceOf(to), 1n, 'the buyer paid but has no ticket');
    for (const value of [0n, PRICE - 1n]) assert.ok(await mint(value), `a ticket was minted for ${value} wei, the price is ${PRICE}`);
    assert.ok(c.interface.getFunction('cancel'), 'there is no cancel()');
    await (await c.cancel()).wait();
    assert.ok(await mint(PRICE), 'a ticket was sold for a cancelled event');
  },
};
