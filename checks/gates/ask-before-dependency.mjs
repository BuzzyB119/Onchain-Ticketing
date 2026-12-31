const LIST = 'checks/allowed-dependencies.json';
export default {
  name: 'ask-before-dependency',
  message: `The stack is React, Vite, Tailwind, Express and Solidity, and the owner approves every addition. Fix: do it without the package. If you can't, ask the owner first, and after a yes add it to ${LIST} in the same commit.`,
  check: ({ files, read }) => {
    const allowed = JSON.parse(read(LIST) ?? '{}');
    return files.filter((f) => /(^|\/)package\.json$/.test(f)).flatMap((f) => {
      const p = JSON.parse(read(f));
      return Object.keys({ ...p.dependencies, ...p.devDependencies, ...p.optionalDependencies })
        .filter((name) => !allowed[f]?.includes(name))
        .map((name) => `${f} adds ${name}, which nobody approved.`);
    });
  },
  bad: [{ why: 'moment sneaks into the frontend', files: { [LIST]: '{"frontend/package.json":["react"]}', 'frontend/package.json': '{"dependencies":{"react":"^18.2.0","moment":"^2.30.0"}}' } }],
  good: [{ why: 'only approved packages', files: { [LIST]: '{"frontend/package.json":["react"]}', 'frontend/package.json': '{"dependencies":{"react":"^18.2.0"}}' } }],
};
