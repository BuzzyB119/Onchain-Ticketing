// Runs every check at the same time. Usage: npm run check
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

const jobs = {
  lint: ['npx', ['--no-install', 'oxlint', '--deny-warnings']],
  gates: ['node', ['checks/gates.mjs']],
  'proof that lint and gates still go red': ['node', ['--test', '--test-reporter=dot', 'checks/prove.test.mjs']],
  'purchase tests': ['node', ['--test', '--test-reporter=spec', 'frontend/test/purchase.test.mjs']],
  'deploy gate': ['node', ['--test', '--test-reporter=spec', 'checks/deploy.test.mjs']],
  'contract tests': ['npx', ['--no-install', 'hardhat', 'test'], 'contracts'],
};

if (!existsSync('node_modules') || !existsSync('contracts/node_modules')) {
  console.error('The checks are not installed. Fix: run `npm run setup`, then `npm run check`.');
  process.exit(1);
}

const start = Date.now();
const seconds = () => ((Date.now() - start) / 1000).toFixed(1);
const run = ([name, [cmd, args, cwd = '.']]) =>
  new Promise((resolve) => {
    let out = '';
    const p = spawn(cmd, args, { cwd, env: { ...process.env, FORCE_COLOR: '0' } });
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('error', (e) => resolve({ name, code: 1, out: String(e), at: seconds() }));
    p.on('close', (code) => resolve({ name, code, out, at: seconds() }));
  });

// Compile once, before the two checks that need the result. Compiling twice at the same time breaks both.
const compiled = run(['compile contracts', ['npx', ['--no-install', 'hardhat', 'compile'], 'contracts']]);
const needsContracts = ['deploy gate', 'contract tests'];
const results = await Promise.all([
  compiled,
  ...Object.entries(jobs).map(async (job) => {
    if (needsContracts.includes(job[0]) && (await compiled).code !== 0) return { name: job[0], code: 1, out: 'Not run: the contracts do not compile.', at: seconds() };
    return run(job);
  }),
]);
for (const r of results) {
  console.log(`${r.code === 0 ? 'PASS' : 'FAIL'}  ${r.at}s  ${r.name}`);
  if (r.code !== 0) console.log(r.out.replace(/^/gm, '      '));
}
console.log(`\nFull check: ${seconds()}s`);
process.exit(results.some((r) => r.code !== 0) ? 1 : 0);
