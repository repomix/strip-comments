import assert from 'node:assert/strict';
import { it } from 'vitest';
import type { StripOptions } from '../../index.js';
import { Kind } from '../../src/lib/comments.ts';
import { profile } from '../../src/lib/regex/profile.ts';
import { selectedComments } from '../../src/lib/regex.ts';
import { select } from '../../src/lib/select.ts';

const line = [Kind.Line, 2, 6];
const block = [Kind.Block, 7, 12];
const markedLine = [Kind.Line | Kind.Protected, 15, 22];
const markedBlock = [Kind.Block | Kind.Protected, 24, 31];
const found = [...line, ...block, ...markedLine, ...markedBlock];
const lines = [...line, ...markedLine];
const blocks = [...block, ...markedBlock];
const both = { line: true, block: true };

it.each<[StripOptions, number[]]>([
  [{}, []],
  [{ line: true }, lines],
  [{ block: true }, blocks],
  [both, found],
  [{ ...both, first: true }, found],
  [{ ...both, keepProtected: true }, [...line, ...block]],
  [{ ...both, safe: true, keepProtected: false }, [...line, ...block]],
  [{ line: true, keepProtected: true }, line],
  [{ block: true, safe: true }, block],
  [{ ...both, safe: 1, keepProtected: 'yes' } as unknown as StripOptions, found],
])('selects ranges for %o', (options, expected) => {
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

it('retains uncertainty and JSX marks only on selected candidates', () => {
  const doubtful = [Kind.Line | Kind.Uncertain, 0, 3];
  const tag = [Kind.Block | Kind.JsxTag, 5, 9];
  const kept = [Kind.Block | Kind.Protected | Kind.Uncertain, 10, 16];
  const ranges = [...doubtful, ...tag, ...kept];
  assert.deepEqual(select([...ranges], { ...both, first: true }), ranges);
  assert.deepEqual(select([...ranges], { block: true, safe: true }), tag);
  assert.deepEqual(select([...ranges], { line: true }), doubtful);
});
