const assert = require('node:assert/strict');
module.exports = {
  name: 'openzeppelin',
  fix: 'inherit ERC721 from `@openzeppelin/contracts/token/ERC721/ERC721.sol` instead of writing the token code yourself.',
  bad: ['BadHomemade'],
  async check({ name }) {
    const hre = require('hardhat');
    const { sourceName } = await hre.artifacts.readArtifact(name);
    const { sources } = (await hre.artifacts.getBuildInfo(`${sourceName}:${name}`)).output;
    const ids = Object.entries(sources).flatMap(([path, s]) => s.ast.nodes.filter((n) => n.nodeType === 'ContractDefinition').map((n) => [n.id, `${path}:${n.name}`, n]));
    const bases = ids.find(([, full]) => full === `${sourceName}:${name}`)[2].linearizedBaseContracts;
    const names = ids.filter(([id]) => bases.includes(id)).map(([, full]) => full);
    assert.ok(names.includes('@openzeppelin/contracts/token/ERC721/ERC721.sol:ERC721'), "it doesn't inherit OpenZeppelin's ERC721");
  },
};
