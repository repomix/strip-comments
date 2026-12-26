import type { TestCase, TestModule } from 'vitest/node';
import expected from '../golden/mocha.json' with { type: 'json' };

// Rebuild Mocha's full title without splitting test names containing " > ".
function fullTitle(test: TestCase) {
  const names = [test.name];
  for (let suite = test.parent; suite.type === 'suite'; suite = suite.parent) {
    names.unshift(suite.name);
  }
  return names.join(' ');
}

export default class Manifest {
  onTestRunEnd(modules: readonly TestModule[]) {
    const remaining = new Map(Object.entries(expected));
    const changes = [];
    for (const module of modules) {
      for (const test of module.children.allTests()) {
        const name = fullTitle(test);
        const { state } = test.result();
        const status = remaining.get(name);
        if (state !== (status === 'pending' ? 'skipped' : status)) {
          changes.push(`${name}: ${status ?? 'unexpected'} -> ${state}`);
        }
        // Consume each name once so a duplicate is also a mismatch.
        remaining.delete(name);
      }
    }
    for (const name of remaining.keys()) changes.push(`Missing: ${name}`);
    if (changes.length) {
      throw new Error(`${changes.length} manifest changes:\n${changes.slice(0, 10).join('\n')}`);
    }
    console.log(`Matched all ${Object.keys(expected).length} test names and statuses from 2.5.8`);
  }
}
