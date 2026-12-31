// Loads one rule per file from checks/lint. Each file also holds its own bad and good examples.
import { readdirSync } from 'node:fs';
import { relative } from 'node:path';

const dir = new URL('./lint/', import.meta.url);
const rules = {};
for (const file of readdirSync(dir).filter((f) => f.endsWith('.mjs'))) {
  const { default: rule } = await import(new URL(file, dir));
  rules[rule.name] = {
    create(context) {
      const path = relative(context.cwd ?? process.cwd(), context.filename).replaceAll('\\', '/');
      if (!rule.files.test(path)) return {};
      return rule.create((node, detail) =>
        context.report({ node, message: detail ? `${detail} ${rule.message}` : rule.message }), path);
    },
  };
}
export default { meta: { name: 'ticketing' }, rules };
