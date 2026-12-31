// The deploy script must refuse a contract that breaks a rule, and deploy one that breaks none (local chain only).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';

const deploy = (CONTRACT) => new Promise((done) =>
  execFile('npx', ['--no-install', 'hardhat', 'run', '--no-compile', 'scripts/deploy.js'], { cwd: 'contracts', maxBuffer: 1e7, env: { ...process.env, CONTRACT, DEPLOY_ARGS: '["1000", "4102444800"]' } },
    (error, out, err) => done({ failed: !!error, text: out + err })));

test('deploy gate', { concurrency: true }, async (t) => {
  await Promise.all([
    t.test('red: a contract that mints for free is refused', async (t) => {
      const { failed, text } = await deploy('BadFreeMint');
      assert.ok(failed && text.startsWith('Not deployed: contract tests fail'), text);
      if (process.env.PROVE) t.diagnostic(text.split('\n')[0]);
    }),
    t.test('green: a contract that follows every rule is deployed', async (t) => {
      const { failed, text } = await deploy('PaidTicket');
      assert.ok(!failed && text.includes('Deployed PaidTicket'), text);
      if (process.env.PROVE) t.diagnostic(text.trim());
    }),
  ]);
});
