'use strict';

const { reporters } = require('mocha');
const expected = require('../golden/mocha.json');

// The 2.5.8 manifest comes from the JSON reporter's passes and pending lists.
module.exports = class Manifest extends reporters.Spec {
  constructor(runner, options) {
    super(runner, options);
    const remaining = new Map(Object.entries(expected));
    const changes = [];
    const record = (test, status) => {
      const name = test.fullTitle();
      // Consume each name once so a duplicate is also a mismatch.
      if (remaining.get(name) !== status) {
        changes.push(`${name}: ${remaining.get(name) ?? 'unexpected'} -> ${status}`);
      }
      remaining.delete(name);
    };
    runner.on('pass', test => record(test, 'passed'));
    runner.on('pending', test => record(test, 'pending'));

    // Report through Mocha's callback. Throwing in an end listener can exit 0.
    this.done = (failures, finish) => {
      if (failures) return finish(failures);
      for (const name of remaining.keys()) changes.push(`Missing: ${name}`);
      if (changes.length) {
        console.error(`${changes.length} manifest changes:\n${changes.slice(0, 10).join('\n')}`);
        return finish(1);
      }
      console.log(`Matched all ${Object.keys(expected).length} test names and statuses from 2.5.8`);
      finish(0);
    };
  }
};
