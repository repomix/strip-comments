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
  '(x: T) => \\u0078 is ($)', '(\\u{78}: T) => x is ($)',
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
  'const f = (x: T): Box<$> => x as Box<$>', 'const x: Box<$> = value as Box<$>',
  'class C { x: Box<$> = value; method(): Box<$> { return x } }\nx as Box<$>',
  'const f = async <T,>(x: T): Box<$> => x satisfies Box<$>', 'const el = <C<Box<$>> />; x as Box<$>'
];
const typed = fc.tuple(fc.boolean(), type(3), fc.constantFrom(...contexts))
  .map(([jsx, t, context]) => {
    const tag = context.startsWith('const el');
    return { jsx: jsx || tag, input: context.replaceAll('$', () => t) + " / 2; 'a/b//c'; 'a/b/*'; f(); /* end */" };
  });

const names = ['await', 'yield', 'let', 'static', 'implements', 'package', 'async', 'of', 'get',
  'set', 'interface', 'private', 'protected', 'public', 'as', 'satisfies', 'type', 'from'];
const flags = fc.constantFrom('g', 'im', 'd', 'y', 'su', 'gi');
const path = fc.tuple(fc.constantFrom('"', "'", '`'), flags,
  fc.array(fc.constantFrom('dir', 'src', 'foo.bar', 'g'), { maxLength: 4 }),
  fc.constantFrom('//b', '/*b', '/child', '-foo//x', '//b\u2028', '//b\u2029'))
  .map(([quote, prefix, parts, tail]) => quote + ['a', prefix, ...parts].join('/') + tail + quote);

const comparison = fc.oneof(
  fc.constantFrom('is()', 'obj.is()', 'f(x)', '(is)()', 'foo?.()', 'f<T>()', 'obj\n.is()', 'typeof\nis()').map(call => `a<{v:${call}}> /[//]/; // real`),
  fc.tuple(fc.constantFrom('typeof', 'void', 'b instanceof', 'b in'),
    fc.constantFrom('is()', 'is -1', 'is - 1n'), fc.constantFrom(' ', ' /* gap */ ', '\n'),
    fc.constantFrom('X', '(X)', '(b?f():X)', '(()=>X)', '((x:T)=>X)', '(f(X))'))
    .map(([op, value, gap, form]) => `a<${form.replace('X', op + gap + value)}> /[//]/; // real`));

const regex = fc.tuple(flags, fc.constantFrom('[//]', '[/*]', '[a//b]', '[/]+', '+[//]', '.*[/*]'), fc.constantFrom('', 'g', 'i'))
  .map(([prefix, cls, suffix]) => `/${prefix}${cls}/${suffix}`);

const ambiguous = fc.oneof(
  fc.tuple(path, fc.constantFrom('if(x)Q', 'while(x)Q', 'f()Q', 'obj[k]Q', '[Q]', 'const p=[Q]'))
    .map(([quoted, form]) => {
      // A ] inside a string can close an apparent regex character class.
      if (form.includes('[Q]')) quoted = quoted.replace('a/', 'a]/');
      if (form === 'f()Q' || form === 'obj[k]Q') quoted = '`' + quoted.slice(1, -1) + '`';
      return 'await / 2; ' + form.replace('Q', quoted) + '; run(); /**/';
    }),
  fc.tuple(regex, fc.constantFrom('', '2; ', '2 + ')).map(([value, before]) => 'await / ' + before + value + '.source.length; run(); /**/')
);

const scripts = fc.tuple(fc.constantFrom(...names), fc.constantFrom(
  'N / 2', 'N / 2 + 1', 'N / /[//]/.source.length', 'N < x > y', 'N < x > y; const el = <p>//x</p>', 'N / 2 + "a/*b"', 'N(x) / 2',
  'N\n/ 2', 'N\n(x) / 2', 'N\n!run()', 'N / "a/g//b"', 'N / 2 + "a/i/*b"'
), fc.constantFrom('EXPR', 'function f(){ EXPR }', 'const f = () => { EXPR };', '({m(){ EXPR }});'),
fc.constantFrom('', 'globalThis.N = 4; ', 'var N = 4; '),
fc.oneof(path, fc.constantFrom("'a/g//b'", '"a/im/*b"', '`a/y//b`', "'a//b'", "'a/foo/*b'", "'a/g/dir//b'", "'a/g/dir/*b'", "'a/g/child'", "'a/d///b'", "'a/g'", "'a/g-foo//x'")))
  .map(([name, expr, wrapper, prefix, path]) => (prefix + wrapper.replace('EXPR', expr + '; const p=' + path + "; 'x/y//b'; f();") + ' /* end */').replace(/N/g, name));

const ranges = (input, sourceType, plugins) => parse(input, { sourceType, plugins, attachComment: false })
  .comments.flatMap(c => [c.start, c.end]);

// A scanner may retain the uncertain tail if only one parse succeeds.
// If both parses succeed and disagree, it must preserve both readings.
const alternateRanges = (input, mode) => {
  try {
    return ranges(input, mode, ['jsx']);
  } catch (err) {
    if (!(err instanceof SyntaxError)) throw err;
    return null;
  }
};

// Exercise the original ambiguous forms and each review family. Use
// interleaved, warmed samples so startup and clock noise do not dominate.
const scaling = [
  ['predicate', 'x as T<(x:T)=>x is (A|B)> / 2; "a/b//c";'],
  ['script path', 'await / 2; if(x)"a/g/*"; run(); /**/\n', 'js'],
  ['regex divisor', 'await / /g+[//]/; run();\n', 'js'],
  ['line trivia', n => 'await <x>y; //' + '<//'.repeat(n) + '\n' + ' '.repeat(n) + 'run()', 'js'],
  ['shared names', n => 'await <x>y; //' + '< //'.repeat(n) + '\n/' + 'a'.repeat(n) + '/;', 'js'],
  ['grouped call', 'a<(b?f():typeof is -1)> /[//]/; run();'],
  ['runtime block', 'a < b ? ()=>{return <x>/*keep*/</x>} : c > d;', 'tsx'],
  ['quoted closing tag', 'await <x> y; "</x>//";run();\n', 'js'],
  ['escaped predicate', 'x as T<(x:T)=>\\u0078 is (A)> / 2; "a/b//c";'],
  ['property call', 'a<{v:is()}> /[//]/; run();'],
  ['late module evidence', n => 'await /[//]/; // bye\n'.repeat(n) + 'export {};', 'js'],
  ['literal member', 'x as T<{v:"ok"\nm():T}> / 2; "a/b//c"; f();'],
  ['void member', 'x as T<{v:void\nm():T}> / 2; "a/b//c"; f();'],
  ['last line', 'await /[//]/;', 'ts', 8192],
  ['invalid escape', n => 'await <x>y; //' + '</\\u{'.repeat(n) + 'q'.repeat(8 * n), 'js', 8192],
  ['unfinished operator', 'a<{v:b in\nis()}> /[//]/; run();'],
  ['typeof expression', 'a<typeof(x)> /[//]/; run();']
];

describe('scanner grammar properties', function() {
  this.timeout(180000);

  for (const jsx of [false, true]) {
    for (const t of ['(x:T)=>\\u0078 is (A)', '(\\u{78}:T)=>x is (A)', '(x:T)=>x is (A|B)', '(x)=>x is (A)', '()=>this is (A)', '(x:T)=>asserts x is (A&B)', '(this:T)=>this is (A)',
      '{ v:Box<<U>(x:U)=>U>; m():T }', '{ v:<T>()=>T }', '{ v:A\n<T>():T }', '{ v:A\n():T }', '{ v:A\n[K]():T }', '{ v:A\nm():T }', '{ v:A\ncheck(x:T): x is (A|B) }', '{ check(x:T): x is (A|B) }', '{ (x:T): asserts x is -1n }',
      '(x:T)=>x /* gap */ is -1n', '(x:T)=>x is { <U>(): U }', '[x: { <U>(): U }]', '() => { <U>(): U }']) {
      it(`should preserve division after ${t} in ${jsx ? 'TSX' : 'TS'}`, () => {
        const input = `x as T<${t}> / 2; 'a/b//c'; f(); /* end */`;
        assert.strictEqual(strip(input, { language: 'js-scanner', jsx, typescript: true }), input.replace('/* gap */', '').replace('/* end */', ''));
      });
    }
  }

  for (const jsx of [false, true]) {
    for (const operand of ['typeof(x)', 'typeof /*gap*/ (x)', '{v:is()}', '{v:\nis()}', '{v:obj.is()}', 'typeof is()', 'typeof is -1', 'b instanceof is()', 'b + is()', 'obj.is()', '(b?f():typeof is -1)', '(()=>typeof is -1)', '(typeof is())']) {
      it(`should keep a regex after a comparison with ${operand} (jsx=${jsx})`, () => {
        const input = `a<${operand}> /[//]/; // real`;
        for (const mode of ['script', 'module']) {
          assert.deepStrictEqual(scanComments(input, jsx, true),
            ranges(input, mode, jsx ? ['typescript', 'jsx'] : ['typescript']));
        }
      });
    }
  }

  it('should separate complete type members from methods before division', () => {
    const values = ['"ok"', "'word'", '`value`', 'void', 'never', 'unknown', 'any', 'null', 'undefined',
      'true', '123', '-42n', 'this', 'yield', 'await', 'typeof obj.in', 'typeof obj.new', 'A<B>', 'A[]', '{a:T}'];
    const members = ['v:', 'readonly v?:', '[key:string]:', '[key]:', '():', 'new():', 'get v():', 'set v(x:', 'f():', 'f<T>():'];
    for (const head of members) {
      for (const value of values) {
        const member = head + value + (head.startsWith('set ') ? ')' : '');
        for (const gap of ['\n', '\r\n', '/*\n*/', ';', ',']) {
          const input = `x as T<{${member}${gap}m():T}> / 2; 'a/b//c'; f(); // end`;
          for (const jsx of [false, true]) {
            assert.deepStrictEqual(scanComments(input, jsx, true),
              ranges(input, 'module', jsx ? ['typescript', 'jsx'] : ['typescript']), input);
          }
        }
      }
    }
  });

  it('should keep a regex after comparisons containing unfinished binary expressions', () => {
    const operators = ['in', 'instanceof', '&', '|', '^', '+', '-', '*', '/', '%', '**', '<<', '>>',
      '>>>', '&&', '||', '??', '<', '>', '<=', '>=', '==', '!=', '===', '!=='];
    for (const op of operators) {
      for (const gap of ['\n', '\r\n', ' /*\n*/']) {
        for (const call of ['is()', 'obj.is()', 'f(x)']) {
          const input = `a<{v:b ${op}${gap}${call}}> /[//]/; run(); // end`;
          for (const jsx of [false, true]) {
            assert.deepStrictEqual(scanComments(input, jsx, true),
              ranges(input, 'module', jsx ? ['typescript', 'jsx'] : ['typescript']), input);
          }
        }
      }
    }
  });

  it('should ignore malformed tag escapes inside a script comment', () => {
    for (const escape of ['\\u{', '\\u{}', '\\u{110000}', '\\uZZZZ']) {
      const input = 'await <x>y; //</' + escape + '\nrun(); // end';
      assert.deepStrictEqual(scanComments(input, true, false), ranges(input, 'script', ['jsx']));
    }
  });

  for (const [name, shape, mode = 'ts', n = 1024] of scaling) {
    it(`should scale linearly for ${name}`, function() {
      this.timeout(30000);
      const build = size => typeof shape === 'string' ? shape.repeat(size) : shape(size);
      const measure = input => {
        const start = process.hrtime.bigint();
        scanComments(input, mode !== 'ts', mode !== 'js');
        return Number(process.hrtime.bigint() - start);
      };
      const ratio = size => {
        const small = build(size);
        const large = build(size * 2);
        let short = Infinity;
        let long = Infinity;
        // Compare best times to reduce the effects of GC and scheduling.
        for (let i = 0; i < 16; i++) {
          const first = measure(i % 2 ? large : small);
          const second = measure(i % 2 ? small : large);
          if (i < 5) continue;
          short = Math.min(short, i % 2 ? second : first);
          long = Math.min(long, i % 2 ? first : second);
        }
        return long / short;
      };
      // Confirm a suspected slowdown at another size before failing.
      const growth = ratio(n);
      if (growth > 2.5) {
        const check = ratio(n * 2);
        assert.ok(check <= 2.5, `${name}: doubling took ${growth.toFixed(2)}x then ${check.toFixed(2)}x`);
      }
    });
  }

  it('should scan repeated JSX probes before long indentation in linear time', function() {
    this.timeout(2000);
    for (const n of [4000, 8000, 16000, 32000]) {
      const shared = 'await <x>y; //' + '< //'.repeat(n) + '\n/' + 'a'.repeat(n) + '/;';
      assert.deepStrictEqual(scanComments(shared, true, false), ranges(shared, 'script', ['jsx']));
      for (const probe of ['<//', '<//\n//', '<//\n/* gap */ //']) {
        const input = 'await <x>y; //' + probe.repeat(n) + '\n' + ' '.repeat(n) + 'run()';
        assert.deepStrictEqual(scanComments(input, true, false), ranges(input, 'script', ['jsx']));
      }
    }
  });

  for (const input of [
    'a < b ? ()=>{return <x>/*keep*/</x>} : c > d; // bye',
    'const el = <C<Box<{ <U>(): U }>> />; run(); // bye',
    'a<is()> /[//]/; // bye', 'a<(obj.is-1)> /[//]/; // bye',
    'const x = a < {v:<T>/*keep*/</T>} > b; // bye'
  ]) {
    it(`should distinguish TSX values and type members in ${input}`, () => {
      assert.strictEqual(strip(input, { language: 'js-scanner', jsx: true, typescript: true }), input.slice(0, -6));
    });
  }

  for (const input of [
    'await <x> y; "</x>//";run()',
    'await / 2; if(x)"a/g/*";run();/**/',
    'await / 2; ["a]/g/*"];run();/**/',
    'await / 2; const p=["a]/g//b"];run()',
    'await / 2; f()`a/g/*`;run();/**/',
    'await / 2; obj[k]`a/g/*`;run();/**/',
    'await / /g[//]/;run()',
    'await / /g+[//]/;run()',
    'await / 2; /[//]/;run()',
    "await / 2; 'a/g//b\u2028';run()",
    "await / 2; 'a/g//b\u2029';run()",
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

  for (const input of [
    'export {x as await, y} from "m"; await /[//]/; run()',
    'import {await as x} from "m"; await /[//]/; run()',
    'await /[//]/; // bye\nexport {}',
    'await /[//]/; // bye\nimport "m"'
  ]) {
    it(`should use module evidence in ${input}`, () => {
      assert.deepStrictEqual(scanComments(input, true, false), ranges(input, 'module', ['jsx']));
    });
  }

  it('should remove a TS comment after a regex when the script array cannot close', () => {
    const input = 'await /[//]/; // bye';
    assert.deepStrictEqual(scanComments(input, false, true), ranges(input, 'module', ['typescript']));
  });

  it('should keep confirmed comments removable before a disagreement and honor static imports', () => {
    const tail = 'await / 2; /[//]/;run(); // keep';
    assert.strictEqual(strip('/* old */' + tail, { language: 'js-scanner' }), tail);
    const input = 'import "m"; await /[//]/; // real';
    assert.deepStrictEqual(scanComments(input, true, false), ranges(input, 'module', ['jsx']));
  });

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
    const input = 'export {};\n' + 'await /["]/g; // real\nawait /"/; // real\n'.repeat(100);
    assert.deepStrictEqual(scanComments(input, true, false), ranges(input, 'module', ['jsx']));
  });

  it('should preserve executable blocks and matching closing text in script strings', () => {
    fc.assert(fc.property(fc.constantFrom('x', 'Box', 'p'), fc.constantFrom('()=>', 'async ()=>', 'function()'),
      fc.constantFrom('"', "'", '`'), fc.constantFrom('//', '/*keep*/'), (tag, fn, quote, marker) => {
        const input = `a < b ? ${fn}{return <${tag}>${marker}</${tag}>} : c > d; // bye`;
        assert.deepStrictEqual(scanComments(input, true, true), ranges(input, 'module', ['jsx', 'typescript']), input);
        const script = `await <${tag}> y; ${quote}</${tag}>${marker}${quote}; run()`;
        assert.deepStrictEqual(scanComments(script, true, false), ranges(script, 'script', ['jsx']), script);
      }), { seed: 264, numRuns });
  });

  it('should recognize module await and generator yield', () => {
    const expr = fc.oneof(regex, fc.constantFrom('/[//]/', '/["\']/g', '/a+;[//]"/', '<p>//text</p>', 'f() / 2'));
    const wrapper = fc.constantFrom('await X', 'await X;', 'async function f(){ await X; }', 'function* f(){ yield X; }');
    fc.assert(fc.property(expr, wrapper, fc.constantFrom(' ', '\n', ' /* gap */ '),
      fc.constantFrom('', 'export {}; ', 'import "m"; '), (value, form, gap, prefix) => {
        const input = prefix + form.replace(' X', gap + value) + '// real';
        const expected = ranges(input, 'module', ['jsx']);
        const actual = scanComments(input, true, false);
        if (!prefix && form.startsWith('await') && value !== 'f() / 2') {
          const script = alternateRanges(input, 'script');
          if (script && String(script) === String(expected)) return assert.deepStrictEqual(actual, expected, input);
          if (!script && actual.length === expected.length) return assert.deepStrictEqual(actual, expected, input);
          return assert.deepStrictEqual(actual, expected.slice(0, -2), input);
        }
        assert.deepStrictEqual(actual, expected, input);
    }), { seed: 260, numRuns });
  });

  it('should match Babel or preserve the baseline behavior on generated TypeScript', () => {
    // Supply a local copy of the released scanner for differential runs.
    // Without one, require exact Babel ranges.
    const baseline = process.env.SCANNER_BASELINE && require(process.env.SCANNER_BASELINE).scanComments;
    const inputs = fc.oneof(typed, comparison.map(input => ({ input, jsx: true })));
    fc.assert(fc.property(inputs, ({ input, jsx }) => {
      const babel = ranges(input, 'module', jsx ? ['typescript', 'jsx'] : ['typescript']);
      const actual = scanComments(input, jsx, true);
      if (baseline && String(actual) !== String(babel)) {
        assert.deepStrictEqual(actual, baseline(input, jsx, true), input);
      } else {
        assert.deepStrictEqual(actual, babel, input);
      }
    }), { seed: 263, numRuns });
  });

  it('should reject comparisons as type arguments in TS and TSX', () => {
    fc.assert(fc.property(comparison, input => {
      for (const jsx of [false, true]) {
        assert.deepStrictEqual(scanComments(input, jsx, true),
          ranges(input, 'module', jsx ? ['typescript', 'jsx'] : ['typescript']), input);
      }
    }), { seed: 261, numRuns });
  });

  it('should keep the tail when a script literal crosses an apparent module regex boundary', () => {
    fc.assert(fc.property(ambiguous, input => {
      assert.deepStrictEqual(ranges(input, 'script', ['jsx']), [input.length - 4, input.length]);
      const script = ranges(input, 'script', ['jsx']);
      const module = alternateRanges(input, 'module');
      const actual = scanComments(input, true, false);
      if (!module && actual.length) return assert.deepStrictEqual(actual, script, input);
      assert.deepStrictEqual(actual, String(script) === String(module) ? script : [], input);
    }), { seed: 262, numRuns });
  });

  it('should preserve script identifiers', () => {
    fc.assert(fc.property(scripts, input => {
      const expected = ranges(input, 'script', ['jsx']);
      const actual = scanComments(input, true, false);
      if (actual.length === 0) {
        // Retain the tail only if an unbound top-level await has
        // different script and module comment boundaries.
        assert.match(input, /^(?:globalThis\.await = 4; )?await\s*\//);
        assert.notDeepStrictEqual(alternateRanges(input, 'module'), expected);
        assert.strictEqual(strip(input, { language: 'js-scanner' }), input);
      } else {
        assert.deepStrictEqual(actual, expected, input);
      }
    }), { seed: 259, numRuns });
  });
});
