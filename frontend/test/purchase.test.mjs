import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buyButton, buyTickets } from '../src/purchase.js';

const BUYER = '0x000000000000000000000000000000000000bEEF';

// Runs a purchase against a fake contract and returns everything that happened, in order.
async function buy({ mint, wait, ...input } = {}) {
  const events = [];
  await buyTickets({
    address: BUYER,
    walletClient: {},
    quantity: 1,
    connect: async () => ({
      mint: async (to) => {
        events.push(`mint ${to}`);
        await mint?.();
        return { wait: async () => { await wait?.(); events.push('confirmed'); } };
      },
    }),
    notify: (message) => events.push(`tell: ${message}`),
    log: (...args) => events.push(['log', ...args]),
    setLoading: (on) => events.push(`loading ${on}`),
    ...input,
  });
  return events;
}

test('a failed purchase tells the buyer, logs the cause and frees the button', async () => {
  const cause = new Error('user rejected');
  const fail = () => { throw cause; };
  const expected = 'A failed purchase must tell the buyer and log the error. Fix: in the catch of buyTickets, call log(...) with the error and notify(...) with a failure message.';
  for (const step of ['mint', 'wait', 'connect']) {
    const events = await buy({ [step]: async () => fail() });
    assert.ok(events.includes('tell: Purchase failed. Check console for details.'), expected);
    assert.ok(events.some((e) => e[0] === 'log' && e.includes(cause)), expected);
    assert.ok(!events.some((e) => String(e).includes('purchased')), 'A failed purchase must not show the success message.');
    assert.equal(events.at(-1), 'loading false', 'The button stays stuck on "Processing...". Fix: call setLoading(false) in a finally block.');
  }
});

test("the buy button is disabled when buying can't work, and the page says why", () => {
  const fix = 'Fix: buyButton must return disabled, plus a hint or label that tells the buyer why.';
  assert.deepEqual(buyButton({ address: undefined, loading: false }), { disabled: true, label: 'Buy with BaseETH', hint: 'Please connect your wallet to purchase tickets.' }, fix);
  assert.deepEqual(buyButton({ address: BUYER, loading: true }), { disabled: true, label: 'Processing...', hint: null }, fix);
  assert.deepEqual(buyButton({ address: BUYER, loading: false }), { disabled: false, label: 'Buy with BaseETH', hint: null }, 'A connected buyer must be able to buy.');
});
