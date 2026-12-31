import assert from 'node:assert/strict';
import { it } from 'vitest';
import { scanComments } from '../../build/lib/scanner.js';
import strip from '../../index.js';
import { Kind } from '../../src/lib/comments.ts';
import { emitScanner } from '../../src/lib/scanner/emit.ts';

const { Block, Line, Protected, Uncertain, JsxTag } = Kind;
const script = 'https://a\n// next\nx()';

it.each<[string, number[]]>([
  [script, [Line | Uncertain, 6, 9, Line, 10, 17]],
  ['x://!protected\n//drop', [Line | Protected | Uncertain, 2, 14, Line, 15, 21]],
  ['x = {} / 2 /* kept *//*drop*/b', [Block | Uncertain, 11, 21, Block, 21, 29]],
  ['<A /* x */ />', [Block | JsxTag, 3, 10]],
  ['<Input //! keep\n disabled />', [Line | Protected, 7, 15]],
  ['x=<A a-/**!*/b/>', [Block | Protected | JsxTag, 7, 13]],
  ['/**//*!x*///!y', [Block, 0, 4, Block | Protected, 4, 10, Line | Protected, 10, 14]],
])('reports comment kinds and marks in %j', (input, ranges) => {
  assert.deepEqual(scanComments(input, true, true), ranges);
});

it('counts an uncertain first candidate only when its kind is selected', () => {
  assert.equal(strip.first(script), script);
  assert.equal(strip.block('https://a\n/*drop*/x', { first: true }), 'https://a\nx');
  assert.equal(strip.line('x = {} / 2 /* kept */;\n// drop\nx()', { first: true }), 'x = {} / 2 /* kept */;\n\nx()');
  assert.equal(strip.first('x://!protected\n//drop', { safe: true }), 'x://!protected\n');
});

it.each(['vue', 'svelte'])('only a real edit consumes first across %s sections', (language) => {
  const before = `<script>${script}</script><style>/*drop*/a</style>`;
  const after = `<script>${script}</script><style>a</style>`;
  assert.equal(strip.first(before, { language }), after);
  assert.equal(strip(before, { language, first: true }), after);
});

it('stops a standalone run at an uncertain block', () => {
  const ranges = [Block, 1, 5, Block | Uncertain, 5, 9, Block, 9, 13];
  assert.equal(emitScanner(' /**//**//**/\nx', ranges, {}), ' /**/\nx');
});

it('stops HTML opener look-ahead at a retained block', () => {
  assert.equal(strip('a</**/!/*!keep*/--b', { safe: true }), 'a<!/*!keep*/--b');
  assert.equal(strip('a</**/!/**//**!keep*/--b', { keepProtected: true }), 'a<!/**!keep*/--b');
  assert.equal(strip('a</**/!/**//**!keep*/--b'), 'a< !--b');
});
