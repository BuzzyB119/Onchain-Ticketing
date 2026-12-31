const assert = require('node:assert/strict');
module.exports = {
  name: 'one-event-per-contract',
  fix: "remove the event id. Every event gets its own copy of this contract, so that a mistake in one event can't touch another. A new event is a new deploy.",
  bad: ['BadManyEvents'],
  async check({ abi }) {
    const found = abi.filter((x) => x.type === 'function' && x.inputs.some((i) => /event_?id/i.test(i.name))).map((x) => x.name);
    assert.deepEqual(found, [], `an event id is passed to: ${found}`);
  },
};
