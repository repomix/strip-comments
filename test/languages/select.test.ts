import assert from 'node:assert/strict';
import { it } from 'vitest';
import type { StripOptions } from '../../index.js';
import { Kind } from '../../src/lib/regex/comments.ts';
import { profile } from '../../src/lib/regex/profile.ts';
import { select, selectedComments } from '../../src/lib/regex/select.ts';

const line = [Kind.Line, 2, 6];
const block = [Kind.Block, 7, 12];
const markedLine = [Kind.Line | Kind.Protected, 15, 22];
const markedBlock = [Kind.Block | Kind.Protected, 24, 31];
const found = [...line, ...block, ...markedLine, ...markedBlock];
const lines = [...line, Kind.Line, 15, 22];
const blocks = [...block, Kind.Block, 24, 31];
const both = { line: true, block: true };
const all = [...line, ...block, Kind.Line, 15, 22, Kind.Block, 24, 31];

it.each<[StripOptions, number[]]>([
  [{}, []],
  [{ line: true }, lines],
  [{ block: true }, blocks],
  [both, all],
  [{ ...both, first: true }, all],
  [{ ...both, keepProtected: true }, [...line, ...block]],
  [{ ...both, safe: true, keepProtected: false }, [...line, ...block]],
  [{ line: true, keepProtected: true }, line],
  [{ block: true, safe: true }, block],
  [{ ...both, safe: 1, keepProtected: 'yes' } as unknown as StripOptions, all],
])('selects ranges for %o and clears the protection bit', (options, expected) => {
  assert.deepEqual(select([...found], options), expected);
});

it('selects nothing from empty input', () => {
  assert.deepEqual(select([], both), []);
});

it('skips a dedicated scan without a marker or an applicable kind', () => {
  const shell = profile({ language: 'shell' });
  assert.ok(shell);
  const rules = { ...shell, scan: () => assert.fail('unexpected scan') };
  assert.deepEqual(selectedComments('echo ok', rules, both), []);
  assert.deepEqual(selectedComments('# line', rules, { block: true }), []);
});
