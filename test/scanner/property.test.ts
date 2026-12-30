import assert from 'node:assert';
import { parse } from '@babel/parser';
import * as fc from 'fast-check';
import { describe, it } from 'vitest';
import type { ScannerTree } from '../../build/lib/scanner.js';
import strip from '../../index.js';
import candidates from '../support/candidates.mts';
import { babelRanges } from '../support/differential.mts';
import { blockComment, gap, leaf, namedKeywordProgram, pieces, program, TRICKY } from '../support/generators.mts';

// Number of generated programs per property. Raise it locally with
// `FC_NUM_RUNS=100000 npm test -- test/scanner/property.test.ts`.
const numRuns = Number(process.env.FC_NUM_RUNS) || 300;

const sameAsBabel = (input: string, file: string, jsx: boolean, typescript = true) => {
  const expected = babelRanges(input, file);
  assert.ok(expected, `the generator produced code Babel cannot parse:\n${input}`);
  assert.deepStrictEqual(candidates(input, jsx, typescript), expected, input);
};

describe('js-scanner property tests against @babel/parser', { timeout: 120000 }, () => {
  it('should return an ordered subset and keep uncertain text on incomplete input', async () => {
    const source = pieces([...TRICKY, 'await ', '<p>', '</p>', 'as T', '>', '{}', '/[//]/', '\n', '\r', '\u2028'], 80);
    // Babel cannot supply ranges for an invalid regex continuation or a
    // truncated block. Keep both sides of a known, unambiguous comment.
    const ambiguous = fc.constantFrom('const r = /a\\\r\n// keep', 'const r = /a\\\n// keep', 'https://host');
    await fc.assert(
      fc.property(
        source,
        fc.boolean(),
        fc.boolean(),
        ambiguous,
        fc.boolean(),
        (input, jsx, typescript, prefix, cut) => {
          candidates(input, jsx, typescript);
          const tail = cut ? '/* ' + input.replaceAll('*/', '* /') : JSON.stringify(input);
          const options = { language: 'js-scanner', jsx, typescript };
          assert.strictEqual(strip(prefix + '\n// drop\n' + tail, options), prefix + '\n\n' + tail);
        },
      ),
      { numRuns },
    );
  });

  it('should remove only the original first eligible range or leave the input intact', async () => {
    const source = pieces([...TRICKY, 'x://host', '//! note', '/* c */', '/**! doc */', '{} / 2 ', '\n'], 80);
    const flags = fc.record({
      jsx: fc.boolean(),
      typescript: fc.boolean(),
      line: fc.boolean(),
      block: fc.boolean(),
      keepProtected: fc.boolean(),
    });
    await fc.assert(
      fc.property(source, flags, (input, flags) => {
        const options = { ...flags, language: 'js-scanner', first: true };
        // An ambiguous first candidate may be kept. An explicit leading
        // comment must be removed, leaving the arbitrary suffix untouched.
        const header = flags.keepProtected ? '/*! keep */' : '';
        const comment = flags.block ? '/* drop */' : '// drop';
        assert.strictEqual(strip.first(header + comment + '\n' + input, options), header + '\n' + input);
        const before = candidates(input, flags.jsx, flags.typescript);
        const output = (strip.parse(input, options) as ScannerTree).compileScanner(options);
        if (flags.block && flags.line) assert.strictEqual(strip(input, options), output);
        if (output === input) return;
        for (let i = 0; i < before.length; i += 2) {
          const start = before[i];
          const end = before[i + 1];
          const comment = input.slice(start, end);
          const block = comment[1] === '*';
          if (block ? !flags.block : !flags.line) continue;
          if (flags.keepProtected && /^\/(?:\/|\*\*?)!/.test(comment)) continue;
          const prefix = input.slice(0, start);
          const suffix = input.slice(end);
          const newline = comment.match(/\r\n|[\r\n\u2028\u2029]/);
          const gaps = newline ? [newline[0]] : block ? ['', ' '] : [''];
          assert.ok(
            gaps.some((gap) => output === prefix + gap + suffix),
            input,
          );
          return;
        }
        assert.fail('Removed a range without an eligible candidate');
      }),
      { numRuns },
    );
  });

  it('should preserve the Babel AST across multiline block comments', async () => {
    const shape = fc.constantFrom(
      'function f(){ return$Cx; }',
      'function f(){ return$C.5; }',
      'x = y$C.5.toFixed()',
      'x = y$C.z',
      'function* g(){ yield$Cx; }',
      'l: while (x) { continue$Cl; }',
      'l: while (x) { break$Cl; }',
      'async$Cx => x',
      'a$C++b',
      'a$C--b',
      'a()$Cb()',
      'x = {}$Cy = 1',
      'f(a,$Cb)',
      'f((a)$C)',
      'a;$Cb',
      'if (a)$Cb',
      'x = a ?$Cb :$Cc',
      'class A { b$C*c() {} }',
      'class A { b = 1$Cc = 2 }',
    );
    const end = fc.constantFrom('', '\n', '\r\n', ' \n', '\n/**/\n');
    const lines = fc.array(fc.constantFrom('\n', '\r\n', '\r', '\u2028', '\u2029'), { minLength: 1, maxLength: 4 });
    const ast = (code: string) =>
      JSON.stringify(parse(code, { attachComment: false }).program, (key, value) =>
        key === 'start' || key === 'end' || key === 'loc' ? undefined : value,
      );
    await fc.assert(
      fc.property(shape, lines, end, (source, breaks, tail) => {
        const input = source.replaceAll('$C', '/*' + breaks.join('text') + '*/' + tail);
        const expected = ast(input);
        for (const preserveNewlines of [false, true]) {
          for (const language of ['js-scanner', 'javascript', 'ts']) {
            assert.strictEqual(ast(strip(input, { language, preserveNewlines })), expected, input);
          }
        }
      }),
      { numRuns },
    );
  });

  it('should separate tokens only where removing a block comment would merge them', async () => {
    const boundary = fc.constantFrom(
      ['typeof', 'value', ' '],
      ['a +', '+b', ' '],
      ['a -', '-b', ' '],
      ['1', '.toString()', ' '],
      ['obj', '.name', ''],
      ['typeof', '(x)', ''],
    );
    await fc.assert(
      fc.property(boundary, blockComment, fc.boolean(), ([a, b, space], comment, template) => {
        const wrap = (text: string) => (template ? '`${' + text + '}`' : text);
        const input = wrap(a + comment + b);
        assert.strictEqual(
          strip(input, { language: 'js-scanner' }),
          wrap(a + (comment.includes('\n') ? '\n' : space) + b),
        );
      }),
      { numRuns },
    );
  });

  it('should preserve plain JavaScript in script and module mode', async () => {
    const shapes = fc.constantFrom(
      'async function f(){x=>x\nawait /[//]/;}',
      'function* f(){x=>x\nyield /[//]/;}',
      'async function f(){x?y=>y:await /[//]/;}',
      'class C{*#f(){yield /[//]/;}}',
      'let a=()=>{let x},b\n/[//]/;',
      'x=class extends class{}{} / 2;',
      'x=class extends f(a=>/[(]/){} / 2;',
      'a</**/!/**/--b;',
      'a<b()> /[//]/;',
      'x=<x-/**/y/>;',
      'x=<A a-/**/b/>;',
      'x=()=>({a:1}) / 2;',
    );
    const ast = (code: string, sourceType: 'module' | 'script') =>
      JSON.stringify(
        parse(code, {
          sourceType,
          plugins: ['jsx'],
          attachComment: false,
        }).program,
        (key, value) => (['start', 'end', 'loc', 'extra'].includes(key) ? undefined : value),
      );
    await fc.assert(
      fc.property(shapes, gap, leaf, (shape, space, value) => {
        const input = shape + space + 'use(' + value + '); // tail';
        sameAsBabel(input, 'generated.js', true, false);
        const output = strip(input, { language: 'js-scanner', jsx: true, typescript: false });
        for (const mode of ['script', 'module'] as const) {
          assert.strictEqual(ast(output, mode), ast(input, mode), input);
        }
      }),
      { numRuns },
    );
  });

  it('should match Babel before filtering and only drop whole ranges in generated TSX', async () => {
    await fc.assert(
      fc.property(program(true), (input) => sameAsBabel(input, 'generated.tsx', true)),
      { numRuns },
    );
  });

  it('regularly generates TSX signatures followed by nested templates', async () => {
    // These signatures used to compete with dozens of unrelated review cases.
    const { counts } = await fc.statistics(
      program(true),
      (source) => (source.includes('interface F {') && source.includes('${`') ? 'signature' : 'other'),
      { seed: 83, numRuns: 100 },
    );
    assert.ok((counts.get('signature') ?? 0) >= 5);
  });

  it('should match Babel before filtering and only drop whole ranges in generated TypeScript', async () => {
    await fc.assert(
      fc.property(program(false), (input) => sameAsBabel(input, 'generated.mts', false)),
      { numRuns },
    );
  });

  it('should match Babel before filtering and only drop whole ranges in scripts that use contextual keywords as names', async () => {
    await fc.assert(
      fc.property(namedKeywordProgram, (input) => {
        const expected = babelRanges(input, 'generated.js');
        assert.ok(expected, `the generator produced code Babel cannot parse:\n${input}`);
        assert.deepStrictEqual(candidates(input, true, false), expected, input);
      }),
      { numRuns },
    );
  });
});
