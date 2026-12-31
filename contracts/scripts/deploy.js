// The only way to deploy. Runs every contract test in strict mode first and stops if one fails.
// Constructor values, if the contract takes any: DEPLOY_ARGS='["<price in wei>", "<event date in unix seconds>"]'
const { spawnSync } = require('node:child_process');
const hre = require('hardhat');
const { ethers } = require('ethers');

const stop = (why) => { console.error(`Not deployed: ${why}`); process.exit(1); };

async function main() {
  const live = hre.network.name !== 'hardhat';
  const name = process.env.CONTRACT ?? 'TicketNFT';
  if (live && name !== 'TicketNFT') stop('test examples never go to a live network. Fix: unset CONTRACT.');

  const env = { ...process.env, STRICT: '1', CONTRACT: name };
  delete env.HARDHAT_NETWORK; // the tests always run on a local chain
  const tests = spawnSync('npx', ['--no-install', 'hardhat', 'test'], { cwd: hre.config.paths.root, encoding: 'utf8', env });
  if (tests.status !== 0) {
    stop(`contract tests fail, and a deployed contract can't be patched. Fix the contract until \`STRICT=1 npx hardhat test\` passes. Don't deploy it another way, such as Remix.\n${tests.stdout}${tests.stderr}`);
  }

  const { abi, bytecode } = await hre.artifacts.readArtifact(name);
  const args = JSON.parse(process.env.DEPLOY_ARGS ?? '[]');
  const inputs = abi.find((x) => x.type === 'constructor')?.inputs ?? [];
  if (args.length !== inputs.length) stop(`the constructor takes ${inputs.map((i) => i.name).join(', ') || 'nothing'}, but DEPLOY_ARGS has ${args.length} values.`);
  if (live && !hre.network.config.accounts.length) stop('there is no key. Fix: run `npx hardhat vars set DEPLOYER_KEY` in contracts. Never put the key in the repo.');

  const signer = await new ethers.BrowserProvider(hre.network.provider).getSigner();
  const contract = await new ethers.ContractFactory(abi, bytecode, signer).deploy(...args);
  await contract.waitForDeployment();
  console.log(`Deployed ${name} to ${await contract.getAddress()} on ${hre.network.name}. Put this address in frontend/src.`);
}
main().catch((e) => stop(e.message));
