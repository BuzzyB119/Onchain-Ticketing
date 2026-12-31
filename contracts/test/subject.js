// Everything a rule may ask about one contract: its source tree, its ABI, and a deployed copy on a local chain.
const hre = require('hardhat');
const { ethers } = require('ethers');

const PRICE = 1000n;
const DAY = 86400n;
const rpc = (method, ...params) => hre.network.provider.send(method, params);

// Runs a call and returns the revert text, or null if it went through.
async function reverted(call) {
  try {
    await (await call()).wait?.();
    return null;
  } catch (e) {
    if (e instanceof TypeError) throw e;
    return e.reason ?? e.revert?.name ?? e.shortMessage ?? e.message;
  }
}

function walk(node, visit) {
  if (!node || typeof node !== 'object') return;
  if (node.nodeType) visit(node);
  for (const value of Object.values(node)) if (typeof value === 'object') walk(value, visit);
}
const find = (node, type, where = () => true) => {
  const found = [];
  walk(node, (n) => n.nodeType === type && where(n) && found.push(n));
  return found;
};

async function subject(name) {
  const artifact = await hre.artifacts.readArtifact(name);
  const full = `${artifact.sourceName}:${name}`;
  const { ast } = (await hre.artifacts.getBuildInfo(full)).output.sources[artifact.sourceName];
  const provider = new ethers.BrowserProvider(hre.network.provider, undefined, { cacheTimeout: -1 });
  const [owner, buyer, other] = await Promise.all([0, 1, 2].map((i) => provider.getSigner(i)));
  return {
    name, abi: artifact.abi, file: ast, node: find(ast, 'ContractDefinition', (n) => n.name === name)[0],
    owner, buyer, other, PRICE, reverted, find,
    async trickyBuyer(again) {
      const { abi, bytecode } = await hre.artifacts.readArtifact('TrickyBuyer');
      const tricky = await new ethers.ContractFactory(abi, bytecode, other).deploy(again);
      return tricky.waitForDeployment();
    },
    // A fresh copy, one day before its event.
    async deploy() {
      const { timestamp } = await provider.getBlock('latest');
      const eventDate = BigInt(timestamp) + DAY;
      const inputs = artifact.abi.find((x) => x.type === 'constructor')?.inputs.length ?? 0;
      const contract = await new ethers.ContractFactory(artifact.abi, artifact.bytecode, owner).deploy(...[PRICE, eventDate].slice(0, inputs));
      await contract.waitForDeployment();
      return Object.assign(contract, {
        held: async () => provider.getBalance(await contract.getAddress()),
        buy: async (who) => (await contract.connect(who).mint(await who.getAddress(), { value: PRICE })).wait(),
        at: async (offset) => { await rpc('evm_setNextBlockTimestamp', `0x${(eventDate + offset).toString(16)}`); },
      });
    },
  };
}
module.exports = { subject, rpc };
