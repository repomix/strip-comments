'use strict';

const assert = require('assert');
const fc = require('fast-check');
const { scanComments } = require('../lib/scanner');
const { checkRanges, babelRanges } = require('./support/differential');

const types = [
  '(x:T)=>\\u0078 is (A)', '(\\u{78}:T)=>x is (A)', '(x:T)=>x is (A|B)', '(x)=>x is (A)', '()=>this is (A)',
  '(x:T)=>asserts x is (A&B)', '(this:T)=>this is (A)', '{ v:Box<<U>(x:U)=>U>; m():T }', '{ v:<T>()=>T }',
  '{ v:A\n<T>():T }', '{ v:A\n():T }', '{ v:A\n[K]():T }', '{ v:A\nm():T }',
  '{ v:A\ncheck(x:T): x is (A|B) }', '{ check(x:T): x is (A|B) }', '{ (x:T): asserts x is -1n }',
  '(x:T)=>x /* gap */ is -1n', '(x:T)=>x is { <U>(): U }', '[x: { <U>(): U }]', '() => { <U>(): U }'
];
const ambiguous = ['this.x', 'import.meta', 'x[y,z]', '[,,]', 'x[a,b,c]', '[,x]', '[x,,y]', 'x[[,]]'];
const operands = [
  ...ambiguous,
  'x as T', 'x satisfies T', 'void x', 'x /* gap */ as T', 'void (x)',
  'typeof(x)', 'typeof /*gap*/ (x)', '{v:is()}', '{v:\nis()}', '{v:obj.is()}', 'typeof is()', 'typeof is -1',
  'b instanceof is()', 'b + is()', 'obj.is()', '(b?f():typeof is -1)', '(()=>typeof is -1)', '(typeof is())'
];
const scripts = [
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
];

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

describe('uncertain lexical goals', function() {
  this.timeout(180000);
  const options = { seed: 258, numRuns: Number(process.env.FC_NUM_RUNS) || 400 };

  for (const op of ['as', 'satisfies']) {
    it(`preserves division and async scope after ${op} types`, () => {
      for (const jsx of [false, true]) {
        const inputs = [
          `x ${op} -.5e-3 | void / 2; "a/b//c"; run()`,
          `async function f(){x ${op} is\nawait /[//]/}`,
          `async function f(){x ${op} as\nawait /[//]/}`,
          `async function f(){x ${op} asserts\nawait /[//]/}`,
          `async function f(){x ${op} T\n[await /[//]/]}`,
          `async function f(){x ${op} T\n< b ? await /[//]/ : c > d}`,
          `x ${op} import("m").T | void / 2; "a/b//c"; run()`,
          `x ${op} T | void / 2; "a/b//c"; run()`,
          `async function f(){const fn = x ${op} () => void\nawait /[//]/; run()}`,
          `async function f(){const fn = x ${op} new () => void\nawait /[//]/; run()}`,
          `async function f(){const fn = x ${op} T extends U ? () => void : void\nawait /[//]/; run()}`,
          `async function f(){const fn = x ${op} T ? () => await / 2 : y; "a/b//c"; run()}`
        ];
        if (jsx) inputs.push(`async function f(){const fn = x ${op} () => void\nawait <p>https://foo</p>; run()}`);
        for (const src of inputs) {
          const input = src + ' // end';
          assert.deepStrictEqual(babelRanges(input, jsx ? 'a.tsx' : 'a.ts'), [src.length + 1, input.length], input);
          assert.deepStrictEqual(scanComments(input, jsx, true), [src.length + 1, input.length], input);
        }
      }
    });
  }

  for (const op of ['as', 'satisfies']) {
    it(`scans comparisons after ${op} as runtime expressions`, () => {
      for (const jsx of [false, true]) {
        for (const src of [
          `x ${op} () => {} < typeof /[//]/; run()`,
          `x ${op} () => {} < typeof /[//]/ > 1; run()`,
          `x ${op} number < typeof /[//]/ > 1; run()`,
          `const invalid = n ${op} number < 0 || paths.filter(p => { return /[//]/.test(p) }).length > 0;`,
          `x ${op} (T) < y > /[//]/; run()`,
          `x ${op} string[] < typeof /[//]/ > 0; run()`
        ]) {
          const input = src + ' // end';
          const expected = babelRanges(input, jsx ? 'a.tsx' : 'a.ts');
          assert.deepStrictEqual(expected, [src.length + 1, input.length]);
          assert.deepStrictEqual(scanComments(input, jsx, true), expected, input);
        }
      }
    });
  }

  it('allows a new JSX statement after a declaration annotation', () => {
    const input = 'let x: () => {}\n<p>https://foo</p>; // end';
    assert.deepStrictEqual(scanComments(input, true, true), babelRanges(input, 'a.tsx'));
  });

  it('reads a comparison after a TSX assertion ending in an object type', () => {
    fc.assert(fc.property(fc.constantFrom('as', 'satisfies'),
      fc.constantFrom('', '() => ', 'new () => ', '<T>() => ', 'T & ', 'T extends U ? T : '),
      fc.constantFrom('{}', '{value:T}', '{f(): {x:T}}', '{<T>(): T}'), fc.constantFrom('', ' ', '\n', ' /* gap */ '),
      fc.constantFrom('typeof /[//]/', 'typeof /[//]/ > 1', 'paths.filter(p => { return /[//]/.test(p) }).length > 0'),
      (op, head, obj, gap, rhs) => {
        const input = `x ${op} ${head}${obj}${gap}< ${rhs}; run(); // end`;
        const expected = babelRanges(input, 'a.tsx');
        assert.ok(expected, input);
        assert.deepStrictEqual(scanComments(input, true, true), expected, input);
      }), options);
  });

  it('preserves regex and JSX operands in comparisons following assertions', () => {
    const complete = fc.constantFrom('number', 'boolean', 'string', 'void', 'unknown', 'never', 'object',
      'any', 'bigint', 'symbol', 'null', 'true', 'this', '1', '"a"', '(T)', 'T[]', 'T[K]', 'Box<T>', 'T | void', 'infer T', '() => asserts x');
    fc.assert(fc.property(complete, fc.constantFrom('as', 'satisfies'), fc.boolean(),
      fc.constantFrom('<', '>', '<=', '>='), fc.constantFrom('', ' ', ' /* gap */ ', '\n'), fc.boolean(),
      (type, op, jsx, cmp, gap, block) => {
        const value = jsx ? '<p>https://foo</p>' : '/[//]/.test(p)';
        const callback = block ? '{ return ' + value + ' }' : value;
        // A bare reference followed by '<' on the same line requires
        // type arguments, so only use it as a comparison across ASI.
        const head = gap === '\n' || cmp.startsWith('>') ? 'T' : type;
        const input = `const invalid = x ${op} ${head}${gap}${cmp} 0 || paths.filter(p => ${callback}).length > 0; // end`;
        checkRanges(input, jsx ? 'a.tsx' : 'a.ts');
      }), options);
  });

  it('preserves operands after generated assertions and annotations', () => {
    const leaf = fc.constantFrom('void', 'T', '1e+5 | void', 'import("m").T', 'typeof obj.key', 'unique symbol', 'keyof T', '() => void',
      '(x:T) => asserts x is T', 'new () => void', 'T extends infer U ? U : void', '{ f():void }');
    const type = depth => depth === 0 ? leaf : fc.tuple(fc.constantFrom(
      '($)', '($) | void', '($) & void', '() => $', 'abstract new () => $', 'Box<$>', '<U>(x:U) => $',
      'T extends U ? $ : void', 'T extends U ? void : $', '{ value: $ }', '[x: $]', '($)[]', '<U = T>(x:U) => {value: $ }'
    ), type(depth - 1)).map(([rule, t]) => rule.replace('$', t));
    fc.assert(fc.property(fc.integer({ min: 0, max: 3 }).chain(type), fc.boolean(),
      fc.constantFrom('as', 'satisfies', ':'), fc.boolean(), fc.constantFrom(' ', '\n', ' /* gap */ '),
      (t, jsx, op, divide, gap) => {
        const declaration = op === ':' ? 'let fn:' : 'const fn = x ' + op;
        const tail = divide ? (op === ':' ? ' = x' : '') + ' / 2; "a/b//c";'
          : '\nawait ' + (jsx ? '<p>https://foo</p>' : '/[//]/') + ';';
        const input = `async function f(){${declaration}${gap}${t}${tail} run()} // end`;
        checkRanges(input, jsx ? 'a.tsx' : 'a.ts');
      }), options);
  });

  it('keeps regex and JSX statements after declaration types', () => {
    for (const type of ['let x: {}', 'let x: is', 'let x: asserts', 'let x: T<() => {}>',
      'declare function f(): () => T']) {
      for (const jsx of [false, true]) {
        const input = type + '\n' + (jsx ? '<p>https://x</p>' : '/[//]/.test(x)');
        assert.deepStrictEqual(babelRanges(input, jsx ? 'a.tsx' : 'a.ts'), [], input);
        assert.deepStrictEqual(scanComments(input, jsx, true), [], input);
      }
    }
  });

  it('does not read a qualified keyword as a conditional type operator', () => {
    for (const op of ['as', 'satisfies']) {
      for (const name of ['extends', 'is', 'infer', 'asserts']) {
        const input = `x ${op} A.${name} ? /[//]/ : false; // end`;
        for (const jsx of [false, true]) {
          assert.deepStrictEqual(scanComments(input, jsx, true), babelRanges(input, jsx ? 'a.tsx' : 'a.ts'), input);
        }
      }
    }
  });

  it('preserves both readings at uncertain type boundaries', () => {
    const types = fc.constantFrom('T', '{}', '{m(): {v:T}}', '() => T', '() => {}', 'A.extends',
      'A.is', 'A.infer', 'is', 'asserts', 'T<() => {}>', 'T extends U ? {a:T} : void');
    const heads = fc.constantFrom('let x:', 'declare function f():', 'x as', 'x satisfies');
    fc.assert(fc.property(heads, types, fc.boolean(), fc.constantFrom('\n', '\r\n', ' /*\n*/ '),
      fc.integer({ min: 0, max: 5 }), (head, type, jsx, gap, index) => {
        const declaration = head.endsWith(':');
        const tails = declaration ? ['/[//]/.test(x)', jsx ? '<p>https://x</p>' : '/[/*]/.test(x)', '`//text`']
          : ['/ 2; "a/b//c"', '<typeof /[//]/ > 1', '`//text`', '/ /[//]/.source.length',
            jsx ? '< <p>https://x</p>' : '< typeof /[//]/', '? /[//]/ : false'];
        const tail = tails[index % tails.length];
        const input = `/* before */ ${head} ${type}${gap}${tail}; // end`;
        checkRanges(input, jsx ? 'a.tsx' : 'a.ts');
        const actual = scanComments(input, jsx, true);
        for (const ended of [true, false]) {
          let forced = false;
          const ranges = scanComments(input, jsx, true, {
            forceTypeEnd(at) {
              forced = true;
              assert.strictEqual(at, input.indexOf(tail));
              return ended;
            }
          });
          if (forced) assert.deepStrictEqual(actual, ranges.slice(0, actual.length), input);
        }
      }), options);
  });

  it('can force different goals at an ambiguous type boundary', () => {
    const input = 'x as A.extends\n/ 2; "a/b//c"; // end';
    const read = ended => scanComments(input, true, true, { forceTypeEnd: () => ended });
    assert.notDeepStrictEqual(read(true), read(false));
    assert.deepStrictEqual(scanComments(input, true, true), []);
  });

  it('recognizes a server component body after a generic return type', () => {
    const input = 'async function Page(): Promise<JSX.Element> { return <p>https://example.org</p>; }';
    assert.deepStrictEqual(scanComments(input, true, true), []);
    // A return annotation still identifies the block beyond header lookahead.
    const long = input.replace('JSX.Element', 'A | '.repeat(400) + 'B');
    assert.deepStrictEqual(scanComments(long, true, true), babelRanges(long, 'a.tsx'));
  });

  it('matches Babel in TSX bodies with annotated return types', () => {
    const header = fc.constantFrom('function Page()', 'async function Page()', 'async function* Page()',
      'function* Page()', 'function Page<T>(x:T)', 'const f = function()', 'const f = async function()',
      'class C { render()', 'class C { async *render()', 'class C { static async render<T>()',
      'const o = { render()', 'const o = { async render()', 'const f = ()', 'const f = async <T,>(x:T)',
      'function Page(): Promise<T>; function Page()', 'class C { render(): Box<T>; render()');
    const result = fc.constantFrom('Promise<JSX.Element>', 'Promise<Box<T>>', 'null | Box<T>',
      'Promise<T> | null', 'Promise<{value:T}>', 'Box<{m(): T}>', 'Promise<T | {a:U}>', 'Box<T> & Props<U>');
    fc.assert(fc.property(header, result, fc.constantFrom(' ', ' /* gap */ ', '\n'),
      fc.constantFrom('https://example.org', '/*keep*/', '//keep'), (head, type, gap, text) => {
        const arrow = head.endsWith('= ()') || head.includes('async <');
        const end = head.startsWith('class') || head.startsWith('const o') ? '}' : '';
        const jsx = `<p title="${text}">${text}</p>`;
        const input = `${head}: ${type}${arrow ? ' =>' : ''}${gap}{ return ${jsx}; }${end} // bye`;
        const expected = babelRanges(input, 'a.tsx');
        assert.ok(expected, input);
        assert.deepStrictEqual(scanComments(input, true, true), expected, input);
      }), options);
  });

  for (const prefix of ['foo?.<await, X>();', 'const a = <T extends await, X>()=>1;',
    'function f(a:Box<A,await,X>){}', 'function f(a:[A,await,X]){}',
    'interface T {await;}', 'enum A { await, X }', 'enum A { await = 1, X }', 'const a = foo?.<X, await, Y>();']) {
    it(`ignores non-binding await in ${prefix}`, () => {
      for (const file of ['a.ts', 'a.tsx']) checkRanges(prefix + ' await /[//]/; run()', file);
    });
  }

  it('does not use ambient bindings or signature parameters as script evidence', () => {
    const declaration = fc.constantFrom('declare function f(await: number):void;', 'declare const await: number;',
      'declare const await = 1;', 'declare function await():void;', 'declare abstract class await {}',
      'declare namespace A { namespace B { const await:number; } }', 'declare module "pkg" { var await:number; }',
      'declare global { let await:number; }', 'declare interface I { f(await:T):void; }',
      'declare abstract class C { abstract f(await:T):void; }', 'declare type F = (await:T)=>T;',
      'declare function f(await:T):T; declare function f(await:U):U;', 'declare const f: (await:T)=>T;');
    fc.assert(fc.property(declaration, fc.boolean(), fc.constantFrom(' ', '\n', ' /* gap */ '),
      (prefix, jsx, gap) => {
        const input = prefix.replace('declare ', 'declare' + (gap === '\n' ? ' ' : gap)) + gap + 'await /[//]/; run(); // end';
        const plugins = jsx ? ['typescript', 'jsx'] : ['typescript'];
        const { comments } = require('@babel/parser').parse(input, { plugins, sourceType: 'module' });
        assert.deepStrictEqual(scanComments(input, jsx, true), comments.flatMap(c => [c.start, c.end]), input);
      }), options);
  });

  it('leaves the module reading available after a body-less overload', () => {
    for (const jsx of [false, true]) {
      const input = 'function f(await:T):void; function f(){} await /[//]/; run()';
      assert.deepStrictEqual(scanComments(input, jsx, true), []);
    }
  });

  it('separates a trailing decimal point from an identifier', () => {
    const strip = require('..');
    for (const preserveNewlines of [true, false]) {
      const options = { language: 'js-scanner', preserveNewlines };
      assert.strictEqual(strip('1./**/in obj', options), '1. in obj');
      assert.strictEqual(strip('1_000./**//**/instanceof C', options), '1_000. instanceof C');
      assert.strictEqual(strip('[...1./**/in obj]', options), '[...1. in obj]');
      assert.strictEqual(strip('0.1./**/toString()', options), '0.1.toString()');
      assert.strictEqual(strip('obj1./**/name', options), 'obj1.name');
    }
  });

  for (const input of ['a < x as T > /[//]/; run()', 'a < x satisfies T > /[//]/; run()',
    'a < void x > /[//]/; run()', 'foo<await, X>(); await /[//]/; run()', 'a<b> <p>/*keep*/</p>; run()']) {
    it(`preserves code in ${input}`, () => {
      for (const file of input.includes('<p>') ? ['a.tsx'] : ['a.ts', 'a.tsx']) checkRanges(input, file);
    });
  }

  for (const operand of [...ambiguous, 'super.x', 'new.target']) {
    it(`keeps the regex after a comparison with ${operand}`, () => {
      const expr = `a < ${operand} > /[//]/; run()`;
      const input = operand === 'super.x' || operand === 'new.target' ? `class C { f() { ${expr} } }` : expr;
      for (const file of ['a.ts', 'a.tsx']) {
        assert.deepStrictEqual(babelRanges(input, file), [], input);
        assert.deepStrictEqual(scanComments(input, file === 'a.tsx', true), [], input);
      }
    });
  }

  it('continues stripping after matched bodies and before private fields', () => {
    for (const input of [
      'function f(): () => Promise<T> { /* gap */ return g; } // end',
      'interface T extends A<X>, B.K<Y, Z> { /* gap */ x: T } // end',
      'class C { #x: Map<K, V>\n /* gap */ #y: Set<T> } // end'
    ]) {
      for (const jsx of [true, false]) {
        assert.deepStrictEqual(scanComments(input, jsx, true), babelRanges(input, jsx ? 'a.tsx' : 'a.ts'), input);
      }
    }
  });

  for (const source of [
    'const X = styled.div<Props>`color:red;`;',
    'const query = sql<Row>`SELECT // text\n${`/* inner */ ${id}`}`;',
    'const n = x < 0 ? 0 : x > 100 ? 100 : x;',
    'const n = x < -100 ? -100 : x > -1 ? -1 : x;',
    'const flags = {before: x < y, after: x > 0};',
    'class X implements A<T>, B<T> {}',
    'const X = class implements A<T>, B<T> {};',
    'class X extends Base<U> implements A<T>, ns.B<Map<T, U>> {}'
  ]) {
    it(`keeps stripping after ${source}`, () => {
      const input = source + ' // remove\nrun(); // end';
      for (const jsx of [false, true]) {
        const expected = babelRanges(input, jsx ? 'a.tsx' : 'a.ts');
        assert.deepStrictEqual(scanComments(input, jsx, true), expected, input);
        // Class headers have a known body, so only the other cases
        // need a forced choice between the two lexical goals.
        if (!source.includes(' implements ')) {
          for (const type of [false, true]) {
            let forced = false;
            const ranges = scanComments(input, jsx, true, {
              forceTypeArgs(at, closing) {
                if (closing && at === input.indexOf('<')) {
                  forced = true;
                  return type;
                }
              }
            });
            assert.ok(forced, input);
            assert.deepStrictEqual(ranges, expected, input);
          }
        }
        assert.strictEqual(require('..')(input, { language: 'js-scanner', jsx, typescript: true }),
          source + ' \nrun(); ');
      }
    });
  }

  it('exercises both lexical goals at the selected opener', () => {
    const input = 'a<typeof(x)> /[//]/; // end';
    const force = type => scanComments(input, false, true, { forceTypeArgs: at => at === 1 ? type : undefined });
    assert.notDeepStrictEqual(force(true), force(false));
    assert.deepStrictEqual(scanComments(input, false, true), []);
  });

  it('only removes comments common to both forced readings', () => {
    const safe = ['name', '#field', ...'()]},;=.?:|&>[', '', '0', '100 ? x : y', '1_000n', '0xFF', '1e-5',
      '-1', '-100 ? x : y', '-0xFF', '-1e-2', '-1_000n',
      '`//text`', '`/*raw*/\n${`nested ${x /*inner*/}`}`'];
    const sensitive = [" / 2; 'a/b//c'", ' /[//]/', ' <X>//text</X>'];
    fc.assert(fc.property(fc.constantFrom(...types, ...operands, 'super.x', 'this[key]', 'new.target', 'b', 'await, X', 'yield, T'), fc.boolean(),
      fc.constantFrom(...safe, ...sensitive), (body, jsx, next) => {
        const input = '/* before */ f<' + body + ' /* inside */> ' + next + (next ? '; // end' : '');
        const actual = scanComments(input, jsx, true);
        const read = (at, type, closeOnly) => scanComments(input, jsx, true, {
          forceTypeArgs(k, closing) {
            if (k === at && (!closeOnly || closing)) return type;
          }
        });
        for (let at = input.indexOf('<'); at >= 0; at = input.indexOf('<', at + 1)) {
          // A JSX decision inside the list can be sensitive even when
          // the token after its closing angle is harmless.
          if (at === input.indexOf('<') && safe.includes(next)) {
            assert.deepStrictEqual(read(at, true, true), read(at, false, true), input);
          }
          for (const type of [true, false]) {
            const ranges = read(at, type, false);
            assert.deepStrictEqual(actual, ranges.slice(0, actual.length), input);
          }
        }
      }), options);
  });

  it('matches Babel or keeps the remaining source from the ambiguous token', () => {
    const ts = fc.oneof(
      fc.tuple(fc.constantFrom('x as T', 'x satisfies T', 'f', 'arr[0]'), fc.constantFrom(...types),
        fc.integer({ min: 0, max: 4 })).map(([head, t, depth]) =>
        head + '<Box'.repeat(depth) + '<' + t + '>'.repeat(depth + 1) + " / 2; 'a/b//c'; f(); /* end */"),
      fc.tuple(fc.constantFrom('foo?.<NAME>();', 'interface A { NAME; }', 'enum A { NAME, X }',
        'const a = <T extends NAME, X>()=>1;', 'function f(a:Box<T, NAME, U>){}'),
        fc.constantFrom('await', 'yield', 'async')).map(([shape, name]) =>
        shape.replace('NAME', name) + ' await /[//]/; run()'),
      fc.constantFrom('await, X', 'T, await, U', 'Box<await, X>').map(t => 'foo<' + t + '>(); await /[//]/; run()'),
      fc.constantFrom(...operands, '{v:b in\nis()}').map(x => 'a<' + x + '> /[//]/; // real')
    );
    fc.assert(fc.property(fc.oneof(
      fc.tuple(ts, fc.constantFrom('a.ts', 'a.tsx')),
      fc.tuple(fc.constantFrom(...scripts, '1./**/in obj', '[...1./**/in obj]'), fc.constant('a.js')),
      fc.tuple(fc.constantFrom('a<b> <p>/*keep*/</p>; run()', 'a<B.C> /* gap */ <X>//text</X>; // end',
        'a < b ? ()=>{return <x>/*keep*/</x>} : c > d; // bye',
        'const x = a < {v:<T>/*keep*/</T>} > b; // bye',
        'const el = <C<Box<{ <U>(): U }>> />; run(); // bye'), fc.constant('a.tsx'))
    ), ([input, file]) => {
      checkRanges(input, file);
    }), options);
  });

  it('keeps the list and the following source when a sensitive token follows', () => {
    const input = "/* first */ x as T<(x:T)=>x /* gap */ is (A)> / 2; 'a/b//c'; f(); // end";
    assert.deepStrictEqual(scanComments(input, true, true), [0, 11]);
    assert.deepStrictEqual(scanComments(input.replace(' / 2', ''), true, true),
      babelRanges(input.replace(' / 2', ''), 'a.tsx'));
  });

  it('recognizes module declarations before or after await', () => {
    for (const input of [
      'export {x as await, y} from "m"; await /[//]/; run()',
      'import {await as x} from "m"; await /[//]/; run()',
      'await /[//]/; // bye\nexport {}',
      'await /[//]/; // bye\nimport "m"'
    ]) {
      assert.deepStrictEqual(scanComments(input), babelRanges(input, 'a.js'), input);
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
});
