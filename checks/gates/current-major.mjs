const deps = (s) => { const p = JSON.parse(s ?? '{}'); return { ...p.dependencies, ...p.devDependencies }; };
const major = (v) => v.match(/\d+/)?.[0];
export default {
  name: 'current-major',
  message: 'A new dependency starts on its current major version, because no code depends on the old one yet. Fix: change the version in package.json and run the install again.',
  check: ({ files, changed, read, readBase, latest }) =>
    changed.filter((f) => /(^|\/)package\.json$/.test(f) && files.includes(f)).flatMap((f) => {
      const before = deps(readBase(f));
      return Object.entries(deps(read(f)))
        .filter(([name]) => !(name in before))
        .flatMap(([name, range]) => {
          const now = latest(name);
          return major(range) === major(now) ? [] : [`${f} adds ${name} ${range}, but the current version is ${now}.`];
        });
    }),
  bad: [{ why: 'wagmi 1 when 2 is current', files: { 'frontend/package.json': '{"dependencies":{"wagmi":"^1.0.0"}}' }, latest: { wagmi: '2.12.0' } }],
  good: [
    { why: 'wagmi 2 when 2 is current', files: { 'frontend/package.json': '{"dependencies":{"wagmi":"^2.0.0"}}' }, latest: { wagmi: '2.12.0' } },
    { why: 'an old major that was already there', files: { 'frontend/package.json': '{"name":"x","dependencies":{"wagmi":"^1.0.0"}}' }, base: { 'frontend/package.json': '{"dependencies":{"wagmi":"^1.0.0"}}' }, latest: { wagmi: '2.12.0' } },
  ],
};
