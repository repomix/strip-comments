import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { skim } from '../../lib/scanner/skim.js';
import { scanComments } from '../../lib/scanner.js';
import type { ScanMetadata } from '../../src/lib/scanner/types';

describe('skimming comment ranges', () => {
  for (const [name, code] of [
    ['escaped quote', String.raw`"a\"//b"`],
    ['nested template expressions', '`// ${f({ x: `x${"/*"}` })}`'],
    ['regex character class', 'const re = /[//]/;'],
    ['division', 'x / 2;\n'],
    ['JSX text', "return <p>it's // text</p>"],
    ['JSX attribute', '<p title="a//b" />'],
    ['nested type arguments', 'const x: Map<K, Set<V>> = new Map();'],
    ['markers in literals', '"<!--"; `-->`;'],
  ]) {
    it(`handles ${name}`, () => {
      const input = code + ' // c';
      const expected = [code.length + 1, input.length];
      assert.deepEqual(skim(input, true, false, expected[0]), expected);
      const metadata: ScanMetadata = { captureCandidates: true };
      assert.deepEqual(scanComments(input, true, false, metadata), expected);
      assert.deepEqual(metadata.candidates, expected);
    });
  }

  it('handles comments in JSX expressions', () => {
    const input = '<p>{/* c */}</p>';
    assert.deepEqual(skim(input, true, false, 4), [4, 11]);
  });

  for (const [name, code] of [
    ['open string', '"abc\n'],
    ['open block', '/* '],
    ['open regex', 'x = /[\n'],
    ['ambiguous slash', 'const theme/[//]/mes'],
    ['escaped newline', '/ \\\n? / 2;'],
    ['line-leading regex before a comment', 'x =\n/re/'],
    ['identifier escape', '\\u{'],
    ['Annex B opener', '<!--'],
    ['Annex B closer', '-->'],
    ['possible URL', 'https://host'],
    ['declaration', 'let x<T>?'],
    ['typed declaration in JavaScript', 'const name<T>= require("x")'],
    ['later binding', 'let x, y<T>'],
    ['control parenthesis', 'for () <T>'],
    ['generic arrow', 'f = <T>(x) => x'],
    ['tag comment', '<A /* c */ />'],
    ['type arguments in a tag', '<Box<T> />'],
    ['possible JSX text', 'x = "<p>"; /* c */ "</p>"'],
    ['incomplete attribute', '<A x="'],
    ['malformed closing tag', '<A></A /* c */>'],
    ['unbalanced interpolation', '`${(}`'],
  ]) {
    it(`hands back ${name}`, () => {
      const input = code + ' // c';
      assert.equal(skim(input, true, false, input.lastIndexOf('//')), undefined);
    });
  }

  it('hands back possible TSX member signatures', () => {
    const input = 'interface I { <T>(): T } // c';
    assert.equal(skim(input, true, true, input.lastIndexOf('//')), undefined);
  });
});
