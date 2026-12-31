import assert from 'node:assert/strict';
import { it } from 'vitest';
import { Kind } from '../../src/lib/regex/comments.ts';
import { emit, layout } from '../../src/lib/regex/emit.ts';

const block = Kind.Block;
const line = Kind.Line;
const words = { separateWords: true };
const continued = { multilineLine: true };
const compact = layout({});
const preserve = layout({ preserveNewlines: true });
const first = layout({ first: true });

it('copies input outside the selection, even when it looks like a comment', () => {
  assert.equal(emit('/*a*/', [], {}, compact), '/*a*/');
  assert.equal(emit('/*a*/X', [line | Kind.Protected, 5, 6], {}, first), '/*a*/');
});

it.each([
  ['_', '0', ' '],
  ['x', '_', ' '],
  ['x', ';', ''],
  ['(', 'y', ''],
  ['x ', 'y', ''],
])('carries the word boundary from %j to %j across adjacent blocks', (left, right, gap) => {
  const i = left.length;
  const ranges = [block, i, i + 1, block | Kind.Protected, i + 1, i + 2];
  assert.equal(emit(left + '@@' + right, ranges, words, compact), left + gap + right);
  assert.equal(emit(left + '@@' + right, ranges, {}, compact), left + right);
});

it('distinguishes the edges of the input from tags around a section', () => {
  const input = ' X\tY \na\n Z ';
  const ranges = [block, 1, 2, block, 3, 4, block, 9, 10];
  assert.equal(emit(input, ranges, {}, compact), 'a\n');
  assert.equal(emit(input, ranges, {}, compact, { start: false, end: false }), ' \t \na\n  ');
  assert.equal(emit(input, ranges, {}, compact, { start: false, end: true }), ' \t \na\n');
  assert.equal(emit(input, ranges, {}, compact, { start: true, end: false }), 'a\n  ');
});

it('does not join across a line comment or a block left by first', () => {
  assert.equal(emit(' X Y\na', [block, 1, 2, line, 3, 4], {}, compact), '  \na');
  assert.equal(emit(' X Y\na', [block, 1, 2, block, 3, 4], {}, first), '  Y\na');
  assert.equal(emit(' X\n Y\na', [block, 1, 2, block, 4, 5], {}, first), ' Y\na');
});

it.each(['\r\n', '\r', '\n'])('handles %j inside a block and after a standalone run', (br) => {
  const body = 'X' + br + 'Y';
  const end = 1 + body.length;
  const ranges = [block, 1, end, block, end, end + 1];
  assert.equal(emit(' ' + body + '@' + br + 'b', ranges, words, compact), 'b');
  assert.equal(emit(' ' + body + '@' + br + 'b', ranges, words, preserve), ' ' + br + br + 'b');
  assert.equal(emit('a' + body + '@b', ranges, words, compact), 'a b');
  assert.equal(emit('a' + body + '@b', ranges, words, preserve), 'a' + br + 'b');
  assert.equal(
    emit('a' + body + '@b', ranges, words, layout({ first: true, preserveNewlines: true })),
    'a' + br + '@b',
  );
});

it('preserves internal breaks only for languages with continued line comments', () => {
  const input = 'xA\r\nB\rC\ny';
  const ranges = [line, 1, 7];
  assert.equal(emit(input, ranges, continued, compact), 'x\ny');
  assert.equal(emit(input, ranges, continued, preserve), 'x\r\n\r\ny');
  assert.equal(emit(input, ranges, {}, preserve), 'x\ny');
});

it('accepts truthy preserveNewlines only on continued lines with first or protection requested', () => {
  const preserveNewlines = 1 as unknown as boolean;
  const input = 'xA\rB\ny';
  const ranges = [line, 1, 4];
  assert.equal(emit(input, ranges, continued, layout({ preserveNewlines })), 'x\ny');
  for (const flags of [{ first: true }, { safe: true }, { keepProtected: true }, { safe: 1 as unknown as boolean }]) {
    const options = layout({ ...flags, preserveNewlines });
    assert.equal(emit(input, ranges, continued, options), 'x\r\ny');
    assert.equal(emit(input, [block, 1, 4], continued, options), 'x\ny');
  }
});
