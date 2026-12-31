import { execFile } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
// Under `npm run`, npm passes its own settings on, and the install would look at this repo instead of the copy.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^npm_/i.test(k)));
const conflict = (json) => {
  const dir = mkdtempSync(join(tmpdir(), 'install-'));
  writeFileSync(join(dir, 'package.json'), json);
  return new Promise((done) =>
    execFile('npm', ['install', '--package-lock-only', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: dir, env }, (error, _, err) => {
      rmSync(dir, { recursive: true });
      done(error && (err.match(/peer .* from .*/)?.[0] ?? err.split('\n').slice(0, 3).join(' ')));
    }));
};
export default {
  name: 'installs-together',
  message: "The versions in this package.json can't be installed together. Fix: change the package named here to a version that accepts the others. Don't use --force or --legacy-peer-deps.",
  check: async ({ files, changed, read }) =>
    (await Promise.all(
      changed.filter((f) => /(^|\/)package\.json$/.test(f) && files.includes(f)).map(async (f) => {
        const why = await conflict(read(f));
        return why ? [`${f}: npm says "${why}".`] : [];
      }),
    )).flat(),
  bad: [{ why: 'a Hardhat plugin for ethers 5 next to ethers 6', files: { 'contracts/package.json': '{"devDependencies":{"@nomiclabs/hardhat-ethers":"^2.2.0","ethers":"^6.13.0"}}' } }],
  good: [{ why: 'one package', files: { 'backend/package.json': '{"dependencies":{"cors":"^2.8.5"}}' } }],
};
