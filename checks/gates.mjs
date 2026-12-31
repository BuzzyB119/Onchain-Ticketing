// Gates look at the whole repo or at what changed since the base branch, not at one file.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const dir = new URL('./gates/', import.meta.url);
export const gates = [];
for (const f of existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.mjs')).sort() : []) {
  gates.push((await import(new URL(f, dir))).default);
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'pipe'] });
const lines = (s) => s.split('\n').filter(Boolean);

function repo() {
  const wanted = process.env.BASE_REF || 'origin/main';
  let base;
  try {
    base = git('merge-base', 'HEAD', wanted).trim();
  } catch {
    console.error(`Can't compare with "${wanted}". Fix: run \`git fetch origin main\`, or set BASE_REF to a commit that exists.`);
    process.exit(1);
  }
  const files = lines(git('ls-files', '--cached', '--others', '--exclude-standard')).filter((f) => existsSync(f));
  return {
    files,
    changed: [...new Set([...lines(git('diff', '--name-only', base)), ...lines(git('ls-files', '--others', '--exclude-standard'))])],
    read: (f) => (existsSync(f) ? readFileSync(f, 'utf8') : null),
    readBase: (f) => { try { return git('show', `${base}:${f}`); } catch { return null; } },
    latest: (name) => execFileSync('npm', ['view', name, 'version'], { encoding: 'utf8' }).trim(),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const state = repo();
  let failed = false;
  for (const gate of gates) {
    for (const problem of await gate.check(state)) {
      failed = true;
      console.error(`${gate.name}: ${problem} ${gate.message}`);
    }
  }
  process.exit(failed ? 1 : 0);
}
