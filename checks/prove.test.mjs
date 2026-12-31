// Every lint rule and gate must reject its bad examples and accept its good ones.
// One rule only: PROVE=<name> node --test checks/prove.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { gates } from './gates.mjs';

const only = process.env.PROVE;
const wanted = (r) => !only || r.name === only;
const config = JSON.parse(readFileSync('.oxlintrc.json', 'utf8'));

function lint(rule, { file, code }) {
  const dir = mkdtempSync(join(tmpdir(), 'lint-'));
  mkdirSync(dirname(join(dir, file)), { recursive: true });
  writeFileSync(join(dir, file), code);
  return new Promise((done) =>
    execFile(resolve('node_modules/.bin/oxlint'), ['-c', resolve('.oxlintrc.json'), '--format=json', file], { cwd: dir }, (_, out) => {
      rmSync(dir, { recursive: true });
      done(JSON.parse(out).diagnostics.filter((d) => d.code === `ticketing(${rule.name})`).map((d) => d.message));
    }));
}

for (const f of readdirSync(new URL('./lint/', import.meta.url)).filter((f) => f.endsWith('.mjs'))) {
  const { default: rule } = await import(`./lint/${f}`);
  if (!wanted(rule)) continue;
  test(`lint ${rule.name}`, { concurrency: true }, async (t) => {
    assert.equal(config.rules[`ticketing/${rule.name}`], 'error', `Turn ticketing/${rule.name} on in .oxlintrc.json`);
    await Promise.all([
      ...rule.bad.map((c) => t.test(`red: ${c.code}`, async (t) => {
        const found = await lint(rule, c);
        assert.ok(found.length, 'the bad example was accepted');
        if (only) t.diagnostic(found[0]);
      })),
      ...rule.good.map((c) => t.test(`green: ${c.code}`, async () => assert.deepEqual(await lint(rule, c), []))),
    ]);
  });
}

for (const gate of gates.filter(wanted)) {
  test(`gate ${gate.name}`, async (t) => {
    const state = ({ files = {}, base = {}, latest = {} }) => ({
      files: Object.keys(files),
      changed: Object.keys({ ...files, ...base }).filter((f) => files[f] !== base[f]),
      read: (f) => files[f] ?? null,
      readBase: (f) => base[f] ?? null,
      latest: (n) => latest[n],
    });
    for (const c of gate.bad) {
      await t.test(`red: ${c.why}`, async (t) => {
        const found = await gate.check(state(c));
        assert.ok(found.length, 'the bad example was accepted');
        if (only) t.diagnostic(`${found[0]} ${gate.message}`);
      });
    }
    for (const c of gate.good) await t.test(`green: ${c.why}`, async () => assert.deepEqual(await gate.check(state(c)), []));
  });
}
