import { onImport } from '../imports.mjs';
export default {
  name: 'no-database',
  files: /^backend\//,
  message:
    'Events are a fixed list in backend/server.js, with no database: this is an MVP. Fix: edit that list. If someone other than the owner has to add events, stop and ask the owner.',
  create: (report) =>
    onImport((n, name) =>
      /^(pg|postgres|mysql2?|mongodb|mongoose|redis|ioredis|(node:|better-)?sqlite3?|knex|sequelize|typeorm|drizzle-orm|firebase(-admin)?|@prisma\/.*|@supabase\/.*|@libsql\/.*)(\/|$)/.test(name) && report(n)),
  bad: [
    { file: 'backend/server.js', code: "const { Pool } = require('pg');" },
    { file: 'backend/db.mjs', code: "import { DatabaseSync } from 'node:sqlite';" },
  ],
  good: [{ file: 'backend/server.js', code: "const cors = require('cors');" }],
};
