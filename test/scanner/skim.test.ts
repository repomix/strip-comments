import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { skim } from '../../build/lib/scanner/skim.js';
import { scanComments } from '../../build/lib/scanner.js';
import type { ScanMetadata } from '../../src/lib/scanner/types';

describe('skimming comment ranges', () => {
  for (const [name, code] of [
    ['escaped quote', String.raw`"a\"//b"`],
    ['nested template expressions', '`// ${f({ x: `x${"/*"}` })}`'],
    ['regex character class', 'const re = /[//]/;'],
    ['regex after return', 'return /[//]/.test(x);\n'],
    ['regex in an arrow', 'x => /[//]/.test(x);\n'],
    ['prefix negation', '!/re/.test(x);\n'],
    ['negated condition', 'if (!/re/.test(x)) f();\n'],
    ['comparison with indexing', 'i++ < this[k]'],
    ['comparison before a conditional', 'i<a?b:c'],
    ['comparison with a dotted name', 'n++<e.length&&f()'],
    ['division in a template', '`size: ${n / 2}`\n'],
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
    ['property named return', 'obj.return /[//]/;\n'],
    ['postfix non-null assertion', 'x! /[//]/;\n'],
    ['another slash after return regex', 'return /x/;'],
    ['another slash after arrow regex', 'x => /x/;'],
    ['another slash after negated regex', 'if (!/x/) {}'],
    ['non-ASCII tag name', 'i++ < a界[k]'],
    ['escaped tag name', 'i++ < a\\u0041[k]'],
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

  for (const code of [
    'return (\n<main className="x">a//b</main>)',
    'function f() { return <p /> }',
    'class C { render() { return <p>a/* text */</p> } }',
    'class C extends React.Component { render() { return <p /> } }',
    'interface C extends Base {} function f() { return <p /> }',
    'const f = () => { return <p>a// text</p> }',
    'const f = () =>\n { return <p /> }',
    'new Map<string, Set<(...args: any[]) => void>>()',
    'type T = Map<A<B>, Promise<?C>>',
    'if (ok) x() < (y + 1)',
    'type T = string; function f() { return (<p>{ok && <b />}</p>) }',
    'x => <p />',
    'ok && <p />',
    'ok || <p />',
    'ok ? <p /> : <b />',
    'render(root, <p />)',
    'const x = <a>{<b />}</a>',
    'const x = <a><Box<T> /></a>',
  ]) {
    it(`handles TSX in ${code}`, () => {
      const input = code + ' // c';
      assert.deepEqual(skim(input, true, true, code.length + 1), [code.length + 1, input.length]);
    });
  }

  it('handles a tag ending in a line comment at EOF', () => {
    assert.deepEqual(skim('<A //', true, true, 3), [3, 5]);
  });

  it('handles TSX line comments between attributes', () => {
    const input = '<A x // c\n y />';
    assert.deepEqual(skim(input, true, true, 5), [5, 9]);
  });

  for (const code of [
    'interface I { <T>(): T }',
    'type T = { f: <X> }',
    'type T = { f: (<A />), g: <X> }',
    'class X { return <A /> }',
    'class X extends React.Component { return <A /> }',
    'class X extends mixin(Y) { return <A /> }',
    'class X extends function.Base {} function f() { return <A>text',
    'interface X extends Base { <A>(): A }',
    'type F = () => { <A>(): A }',
    'const f = () => { obj.return <A /> }',
    'const obj = { name?<T>() {} }',
    'const f = <T>(x: T) => x',
    'x as return <A />',
  ]) {
    it(`hands back ambiguous TSX in ${code}`, () => {
      const input = code + ' // c';
      assert.equal(skim(input, true, true, input.lastIndexOf('//')), undefined);
    });
  }
});
