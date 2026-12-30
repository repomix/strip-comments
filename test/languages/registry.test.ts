import assert from 'node:assert/strict';
import { it } from 'vitest';
import { languages as table } from '../../src/lib/languages.ts';
import { languages, profiles } from '../compat/results.mts';

it('has exactly the supported language names and shared profiles', () => {
  assert.deepEqual(Object.keys(table), languages);
  const covered = Object.entries(profiles).flatMap(([name, aliases]) => [name, ...aliases]);
  assert.deepEqual(covered.sort(), [...languages].sort());
  assert.equal(new Set(Object.values(table)).size, Object.keys(profiles).length);
  for (const [name, aliases] of Object.entries(profiles)) {
    for (const alias of aliases) assert.equal(table[alias], table[name], alias);
  }
});
