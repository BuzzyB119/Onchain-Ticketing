import { posix } from 'node:path';
import { onImport } from '../imports.mjs';
const layer = (p) => /^(frontend|backend|contracts)\//.exec(p)?.[1];
export default {
  name: 'layers',
  files: /^(frontend|backend|contracts)\//,
  message:
    'frontend, backend and contracts are deployed separately, so an import from one into another breaks when it is live. Fix: get backend data over HTTP, and copy a contract ABI into the frontend.',
  create: (report, path) =>
    onImport((n, name) => {
      if (typeof name !== 'string' || !name.startsWith('.')) return;
      const target = posix.normalize(posix.join(posix.dirname(path), name));
      if (layer(`${target}/`) !== layer(path)) report(n);
    }),
  bad: [
    { file: 'frontend/src/components/EventList.jsx', code: "import { events } from '../../../backend/server.js';" },
    { file: 'backend/server.js', code: "const abi = require('../contracts/artifacts/TicketNFT.json');" },
  ],
  good: [{ file: 'frontend/src/App.jsx', code: "import EventList from './components/EventList';" }],
};
