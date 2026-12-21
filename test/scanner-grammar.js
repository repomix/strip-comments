'use strict';

const assert = require('assert');
const fc = require('fast-check');
const { parse } = require('@babel/parser');
const { scanComments } = require('../lib/scanner');
const strip = require('..');

const numRuns = Number(process.env.FC_NUM_RUNS) || 400;
const leaf = fc.constantFrom('A', 'unknown', 'this', 'never', 'true', '1e+5', '-.5e-3', '-123n',
  '"a//b"', "'a/*b'", 'unique symbol', 'typeof obj.key', 'import("m").T', 'asserts', 'keyof T');

// Each $ is an independently generated child. Parentheses isolate the
// precedence of unions, conditionals and signatures from their parent.
const productions = [
  '($)', '($) | ($)', '($) & ($)', 'keyof ($)', '($)[K]', 'readonly ($)[]',
  'T extends ($) ? ($) : ($)', 'T extends infer U extends ($) ? U : never',
  '`a${($) & string}/b`', 'Box<$>', 'Pair<$, $>',
  '[($), ($)?, ...($)[]]', '[x: $, y?: $, ...z: ($)[]]',
  '(x: T) => x is $', '(x: T) => asserts x', '(x: T) => asserts x is ($)',
  '(this: T) => this is ($)', '(x: $) => $', 'new <U>() => $', 'abstract new (x: $) => $',
  '<const U extends ($) = ($)>(x: U) => $',
  '{ +readonly [K in keyof T as `get${K & string}`]-?: $ }',
  '{ -readonly [P in K]+?: $ }', '{ readonly a?: $; b: $ }',
  '{ [key: string]: $ }', '{ [sym]: $; m<U = T>(x: U): $ }',
  '{ <U>(x: U): $; new <U>(): $ }', '{ get x(): $; set x(v: T) }'
];
const type = depth => depth === 0 ? leaf : fc.oneof(leaf,
  fc.tuple(fc.constantFrom(...productions), type(depth - 1), type(depth - 1), type(depth - 1))
    .map(([rule, ...args]) => rule.replace(/\$(?!\{)/g, () => args.shift())));

const contexts = [
  'x as Box<$>', 'x satisfies Box<$>', 'fn<$>', 'a[0]<$>', 'fn<$>(x)',
  'const f = (x: T): Box<$> => x', 'const x: Box<$> = value',
  'class C { x: Box<$> = value; method(): Box<$> { return x } }\nx',
  'const f = async <T,>(x: T): Box<$> => x', 'const el = <C<Box<$>> />; x'
];
const typed = fc.tuple(fc.boolean(), type(3), fc.constantFrom(...contexts))
  .map(([jsx, t, context]) => {
    const tag = context.startsWith('const el');
    return { jsx: jsx || tag, input: context.replace('$', () => t) + " / 2; 'a/b//c'; 'a/b/*'; f(); /* end */" };
  });

const names = ['await', 'yield', 'let', 'static', 'implements', 'package', 'async', 'of', 'get',
  'set', 'interface', 'private', 'protected', 'public', 'as', 'satisfies', 'type', 'from'];
const scripts = fc.tuple(fc.constantFrom(...names), fc.constantFrom(
  'N / 2', 'N / 2 + 1', 'N / /[//]/.source.length', 'N < x > y', 'N < x > y; const el = <p>//x</p>', 'N / 2 + "a/*b"', 'N(x) / 2',
  'N\n/ 2', 'N\n(x) / 2', 'N\n!run()', 'N / "a/g//b"', 'N / 2 + "a/i/*b"'
), fc.constantFrom('EXPR', 'function f(){ EXPR }', 'const f = () => { EXPR };', '({m(){ EXPR }});'),
fc.constantFrom('', 'globalThis.N = 4; ', 'var N = 4; '),
fc.constantFrom("'a/g//b'", '"a/im/*b"', '`a/y//b`', "'a//b'", "'a/foo/*b'", "'a/g/dir//b'", "'a/g/dir/*b'", "'a/g/child'", "'a/d///b'", "'a/g'", "'a/g-foo//x'"))
  .map(([name, expr, wrapper, prefix, path]) => (prefix + wrapper.replace('EXPR', expr + '; const p=' + path + "; 'x/y//b'; f();") + ' /* end */').replace(/N/g, name));

const ranges = (input, sourceType, plugins) => parse(input, { sourceType, plugins, attachComment: false })
  .comments.flatMap(c => [c.start, c.end]);

describe('scanner grammar properties', function() {
  this.timeout(180000);

  for (const jsx of [false, true]) {
    for (const t of ['(x:T)=>x is (A|B)', '(x:T)=>asserts x is (A&B)', '(this:T)=>this is (A)',
      '(x:T)=>x /* gap */ is -1n', '(x:T)=>x is { <U>(): U }', '[x: { <U>(): U }]', '() => { <U>(): U }']) {
      it(`should preserve division after ${t} in ${jsx ? 'TSX' : 'TS'}`, () => {
        const input = `x as T<${t}> / 2; 'a/b//c'; f(); /* end */`;
        assert.strictEqual(strip(input, { language: 'js-scanner', jsx, typescript: true }), input.replace('/* gap */', '').replace('/* end */', ''));
      });
    }
  }

  for (const input of [
    'const el = <C<Box<{ <U>(): U }>> />; run(); // bye',
    'a<is()> /[//]/; // bye', 'a<(obj.is-1)> /[//]/; // bye',
    'const x = a < {v:<T>/*keep*/</T>} > b; // bye'
  ]) {
    it(`should distinguish TSX values and type members in ${input}`, () => {
      assert.strictEqual(strip(input, { language: 'js-scanner', jsx: true, typescript: true }), input.slice(0, -6));
    });
  }

  for (const input of [
    "globalThis.await=4; const n=await / 2; const p='a/g//b'; f();",
    "await / 2; 'a/g/dir//b'; run(); /* keep */",
    "await / 'a/im/*b'; f(); /* keep */",
    "await / 2; 'a/g'; 'a/b//c'; f(); // keep"
  ]) {
    it(`should keep an ambiguous script tail in ${input}`, () => {
      assert.ok(ranges(input, 'script', ['jsx']));
      assert.strictEqual(strip(input, { language: 'js-scanner' }), input);
    });
  }

  it('should not mistake an unrelated JSX closing tag for an await operand', () => {
    const input = 'await < x > y; const el = <p>//text</p>; // bye';
    assert.deepStrictEqual(scanComments(input, true, false), ranges(input, 'script', ['jsx']));
  });

  it('should preserve nested TypeScript types before division', () => {
    fc.assert(fc.property(typed, ({ jsx, input }) => {
      const expected = ranges(input, 'module', jsx ? ['typescript', 'jsx'] : ['typescript']);
      assert.deepStrictEqual(scanComments(input, jsx, true), expected, input);
    }), { seed: 258, numRuns });
  });

  it('should strip real comments after module regexes containing quotes in a long file', () => {
    const input = 'await /["]/g; // real\nawait /"/; // real\n'.repeat(100);
    assert.deepStrictEqual(scanComments(input, true, false), ranges(input, 'module', ['jsx']));
  });

  it('should recognize module await and generator yield', () => {
    const expr = fc.constantFrom('/[//]/', '/["\']/g', '/a+;[//]"/', '<p>//text</p>', 'f() / 2');
    const wrapper = fc.constantFrom('await X', 'await X;', 'async function f(){ await X; }', 'function* f(){ yield X; }');
    fc.assert(fc.property(expr, wrapper, fc.constantFrom(' ', '\n', ' /* gap */ '), (value, form, gap) => {
      const input = form.replace(' X', gap + value) + '// real';
      assert.deepStrictEqual(scanComments(input, true, false), ranges(input, 'module', ['jsx']), input);
    }), { seed: 260, numRuns });
  });

  it('should preserve script identifiers', () => {
    fc.assert(fc.property(scripts, input => {
      const expected = ranges(input, 'script', ['jsx']);
      const actual = scanComments(input, true, false);
      if (actual.length === 0) {
        // With no sourceType option either interpretation must keep all code.
        assert.match(input, /^(?:globalThis\.await = 4; )?await\s*\//);
        assert.strictEqual(strip(input, { language: 'js-scanner' }), input);
      } else {
        assert.deepStrictEqual(actual, expected, input);
      }
    }), { seed: 259, numRuns });
  });
});
