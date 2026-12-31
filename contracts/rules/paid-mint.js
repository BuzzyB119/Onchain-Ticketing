const assert = require('node:assert/strict');
module.exports = {
  name: 'paid-mint',
  fix: 'make `mint(address to)` public and payable, without onlyOwner, with `constructor(uint256 price, uint256 eventDate)`, and revert when `msg.value` is below the price in wei.',
  bad: ['BadFreeMint', 'BadOwnerOnlyMint'],
  async check({ deploy, buyer, reverted, PRICE }) {
    const c = await deploy();
    assert.ok(c.interface.getFunction('mint')?.payable, "mint can't take a payment");
    const to = await buyer.getAddress();
    assert.equal(await reverted(() => c.connect(buyer).mint(to, { value: PRICE })), null, "a buyer who pays the price can't mint");
    assert.equal(await c.balanceOf(to), 1n, 'the buyer paid but has no ticket');
    for (const value of [0n, PRICE - 1n]) assert.ok(await reverted(() => c.connect(buyer).mint(to, { value })), `a ticket was minted for ${value} wei, the price is ${PRICE}`);
  },
};
