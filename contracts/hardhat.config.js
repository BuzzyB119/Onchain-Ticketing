const { subtask, vars } = require('hardhat/config');
const { TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD, TASK_COMPILE_SOLIDITY_GET_SOURCE_PATHS } = require('hardhat/builtin-tasks/task-names');
const { readdirSync } = require('node:fs');
const { join } = require('node:path');

// The contract sits next to node_modules, so name the folders to compile instead of taking everything.
subtask(TASK_COMPILE_SOLIDITY_GET_SOURCE_PATHS, async () =>
  [__dirname, join(__dirname, 'test/fixtures')].flatMap((dir) => readdirSync(dir).filter((f) => f.endsWith('.sol')).map((f) => join(dir, f))));

// Use the compiler that npm installed with Hardhat when its version fits, so nothing is downloaded.
subtask(TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD, async ({ solcVersion }, hre, runSuper) => {
  const solc = require('solc/package.json');
  if (solc.version !== solcVersion) return runSuper();
  return { version: solcVersion, longVersion: solcVersion, compilerPath: require.resolve('solc/soljson.js'), isSolcJs: true };
});

const key = vars.get('DEPLOYER_KEY', '');

module.exports = {
  solidity: { version: '0.8.26', settings: { evmVersion: 'cancun' } },
  networks: {
    baseSepolia: { url: 'https://sepolia.base.org', chainId: 84532, accounts: key ? [key] : [] },
  },
};
