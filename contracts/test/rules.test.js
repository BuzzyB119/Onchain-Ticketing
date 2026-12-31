// Runs every rule in contracts/rules against the ticket contract, and proves each rule still goes red on its bad examples.
// STRICT=1 (the deploy script sets it) ignores known-open.json, so an open rule blocks a deploy.
const assert = require('node:assert/strict');
const { existsSync, readdirSync } = require('node:fs');
const { join } = require('node:path');
const { subject, rpc } = require('./subject');

const dir = join(__dirname, '../rules');
const rules = existsSync(dir) ? readdirSync(dir).map((f) => require(join(dir, f))) : [];
const open = existsSync(join(__dirname, '../known-open.json')) ? require('../known-open.json') : {};
const target = process.env.CONTRACT ?? 'TicketNFT';

const problem = async (rule, name) => {
  const snapshot = await rpc('evm_snapshot');
  try {
    await rule.check(await subject(name));
    return null;
  } catch (e) {
    if (!(e instanceof assert.AssertionError)) throw e; // a crash is not a verdict
    return `${name}: ${e.message.split('\n')[0]}\n  Fix: ${rule.fix}`;
  } finally {
    await rpc('evm_revert', snapshot);
  }
};

describe(target, () => {
  for (const rule of rules) {
    const isOpen = rule.name in open && !process.env.STRICT;
    it(`${rule.name}${isOpen ? ' (known to be open, blocks deploys)' : ''}`, async () => {
      const found = await problem(rule, target);
      if (isOpen) assert.ok(found, `${rule.name} holds now. Fix: delete it from contracts/known-open.json, so it can't break again.`);
      else assert.equal(found, null, found);
    });
  }
});

describe('rules still go red', () => {
  for (const rule of rules) {
    it(rule.name, async () => {
      assert.equal(await problem(rule, 'PaidTicket'), null, 'the good example was rejected');
      for (const name of rule.bad) {
        const found = await problem(rule, name);
        assert.ok(found, `${name} was accepted`);
        if (process.env.PROVE) console.log(`      red: ${found}`);
      }
    });
  }
});
