'use strict';

const assert = require('assert');
const candidates = require('./support/candidates');
const fc = require('fast-check');
const strip = require('..');
const { parse } = require('@babel/parser');
const { babelRanges } = require('./support/differential');

// Number of generated programs per property. Raise it locally with
// `FC_NUM_RUNS=100000 npx mocha test/scanner-property.js`.
const numRuns = Number(process.env.FC_NUM_RUNS) || 300;

// Text pieces that tempt a naive scanner: comment openers, quotes, URLs.
const TRICKY = ['a', ' ', '/', '*', '//', '/*', '*/', "'", '"', '`', 'https://x.io/a', '#'];
const pieces = (list, maxLength = 6) => fc.array(fc.constantFrom(...list), { maxLength }).map(p => p.join(''));

const blockComment = pieces([...TRICKY, '\n']).map(s => `/*${s.replace(/\*\//g, '* /')}*/`);
const lineComment = pieces(TRICKY).map(s => `//${s}\n`);
// Whitespace or a comment between two tokens.
const gap = fc.oneof(
  fc.constantFrom(' ', '\n', '\u00a0', '\u3000'),
  blockComment.map(c => ` ${c} `),
  lineComment.map(c => ` ${c}`)
);

const quoted = q => pieces([...TRICKY, '\\']).map(s => q + s.replace(/\\/g, '\\\\').split(q).join('\\' + q) + q);
const string = fc.oneof(quoted("'"), quoted('"'));

// Regex literals such as /[/*]/, /\/\//, /'/ with optional flags.
const regex = fc.tuple(
  fc.array(fc.constantFrom('a', '\\/', '\\*', "'", '"', '`', '[/*]', '[//]', "[/']", '.'), { minLength: 1, maxLength: 4 }),
  fc.constantFrom('', 'g', 'i')
).map(([body, flags]) => `/${body.join('')}/${flags}`);

const templateText = pieces(['a', ' ', '//', '/*', '*/', "'", '"', 'https://x.io/a', '\\`', '{', '}', '$x']);
const jsxText = pieces(['a', ' ', '//', '/*', '*/', "'", '"', 'https://x.io/a', '\n', '&amp;']);
const attr = fc.constantFrom('', ' href="//x.io/*"', " title='// /*'", ' disabled', ' extends', ' extends disabled');

const leaf = fc.oneof(
  fc.constantFrom('a', 'b', 'value', 'obj.return', '1', '2.5'),
  string,
  regex,
  templateText.map(t => `\`${t}\``)
);

/**
 * Expressions for JavaScript (with JSX when `jsx`) or TypeScript (without
 * JSX, with type assertions and non-null assertions).
 */

const expression = jsx => fc.letrec(tie => {
  const expr = fc.oneof({ depthSize: 'small', withCrossShrink: true },
    leaf,
    leaf,
    fc.tuple(tie('expr'), gap, fc.constantFrom('/', '+', '<', '-'), gap, tie('expr')).map(p => p.join('')),
    tie('expr').map(e => `(${e}) / 2`),
    tie('expr').map(e => `({ a: ${e} })`),
    tie('expr').map(e => `f(${e})`),
    tie('expr').map(e => `(() => ${e})`),
    fc.tuple(templateText, tie('expr'), templateText).map(([a, e, b]) => `\`${a}\${${e}}${b}\``),
    ...(jsx ? [
      tie('element').map(el => `(${el})`),
      tie('expr').map(e => `(<T extends unknown>(x: T) => ${e})`)
    ] : [
      tie('expr').map(e => `(<string>${e})`),
      tie('expr').map(e => `(${e} as string)`),
      fc.constantFrom('a', 'value').map(id => `${id}! / 2`)
    ])
  );
  const child = fc.oneof(
    jsxText,
    tie('expr').map(e => `{${e}}`),
    blockComment.map(c => `{${c}}`),
    tie('element')
  );
  const element = fc.oneof({ depthSize: 'small' },
    attr.map(a => `<br${a} />`),
    fc.tuple(fc.constantFrom('p', 'Foo', 'a.b', 'Table', 'Text', 'T'), attr, fc.array(tie('child'), { maxLength: 3 }))
      .map(([name, a, kids]) => `<${name}${a}>${kids.join('')}</${name}>`),
    // a function type in the type arguments of an element
    attr.map(a => `<Box<() => void>${a} />`),
    fc.array(tie('child'), { maxLength: 3 }).map(kids => `<>${kids.join('')}</>`)
  );
  return { expr, child, element };
}).expr;

const REVIEW_SHAPES = [
  "const v = value as Size<<T>(x:T)=>T>$G/ $E; 'src/foo/*'; /* end */",
  "const v = Size<new <T>() => T>$G/ $E; 'src/foo/*'; /* end */",
  "const v = Size<1e+5>$G/ $E; 'src/foo/*'; /* end */",
  "{ interface F { <T>$G(x: T): T } } const v = '{/* keep */}'; // bye",
  "{ type F = { new <T>$G(x: T): T; m?<U>(x: U): U }; } const v = '{/* keep */}'; // bye",
  "{ let f: { <T extends {}>$G(x: T): T }; } const v = '{/* keep */}'; // bye",
  "const v = x =>$G function(){} / $E; 'src/foo/*'; /* end */",
  "const v = async (x: T) =>$G class {} / $E; 'src/foo/*'; /* end */",
  "const v = arr[0]$G<T> / $E; 'src/foo/*'; /* end */",
  "const v = obj?.[x]$G<T> / $E; 'src/foo/*'; /* end */",
  "const v = fn!<T>$G/ $E; 'src/foo/*'; /* end */",
  "const v = x as void$G/ $E; '//';",
  "const v = x satisfies await$G/ $E; '//';",
  "const v = function():is{}$G/ $E; '//';",
  "{ interface satisfies {}$G/[//]/; }",
  "{ class as {}$G/[//]/; }",
  "const v = {let: 0, x: 1$G/ $E}; '//';",
  "function* g(){ (yield); yield$G/[//]/; }",
  "const v = obj?.default$G/ $E; '/*';",
  "const v = foo. /* c */ default / $E; '//';",
  "{ class P { #return = 4; f() { return this.#return$G/ 2; } } }",
  "const v = <p{...props}>https://x.io/*a*/</p>;",
  "const v = <p>//t</ p>;",
  "const v = <p>//ok</p /* > */>; '//';",
  "{ async function F() { for await (const p of ps)$G/[/*]/.test(p); } }",
  "import 'setup'\n/[/*]/.test(p);",
  "{ debugger\n/[//]/.test(s); }",
  "{ let x$G\n/[//]/.test(s); }",
  "while (a) { break\n/[//]/.test(s) }",
  "{ function F() { return\n{}\n/[//]/.test(s) } }",
  "{ type T = string\n/[//]/.test(s); }",
  "{ type X = {} \n/[//]/.test(s); }",
  "const v = fn<T> / $E; '//';",
  "const v = n as Box<T>$G/ $E; '/*';",
  "const v = function (a = function () {}) {}$G/ $E;",
  "const v = a > {}$G/ $E;",
  "if (of / 2) x('//');",
  "const v = (<T /* x */,>(p: T) => p);",
  "const v = (<T extends /* c */ unknown>(p: T) => p);",
  "const v = [...typeof /[//]/];",
  "for (of / /[//]/;;) break;",
  "L: while (a) { break L\n/[//]/.test(s); }",
  "{ let x: T$G\n/[//]/.test(s); }",
  "{ let x: T, y = a\n/ 2; '/*'; }",
  "const v = x as {}$G/ $E; '//';",
  "const v = x as Foo<'a'>$G/ $E; '/*';",
  "const v = < >//hi</>;",
  "const v = <X>//hi< /X>;",
  "const v = <X>//hi</ /*c*/ X>;",
  "const v = <X a=<Y>//hi</Y> b='//' />;",
  "const v = (<T extends { a: 1; b: 2 }>(p: T) => p);",
  "for (const x of /[//]/.exec(s)) {}",
  "for (let x of <p>/* t */</p>) {}",
  "{ let a, b\n/[/*]/.test(x); }",
  "{ let x!: number\n/[/*]/.test(y); }",
  "const v = x as Foo<{}>$G/ $E; '//';",
  "const v = n as Map<K, Box<V>> / $E; '//';",
  "const v = [a, b / 2]; '//';",
  "{ type T = string\n(x) / 2; '/*'; }",
  "{ let \\u0061\n/[/*]/.test(s); }",
  "const v = \\u{61} / 2; '//';",
  "const v = <X.Y>/* t */</X . Y>;",
  "const v = <X / >; '//';",
  "{ let x: [A, B]\n/[//]/.test(s); }",
  "{ let x: Foo<A, B>\n/[//]/.test(s); }",
  "declare function F(): string\n/[//]/.test(s);",
  "function F(): T {} const v = a / b; '//';",
  "const v = f<T>/2; '//';",
  "const v = <Box<`/*a*/`> />;",
  "const v = <Box<\"a\\\"//\"> />;",
  "const v = <X / /*c*/ >; '//';",
  "/* <// */ const v = <X>//t</X>;",
  "const v = class extends f(/\\)/) {}$G/ $E; '//';",
  "const v = <X>/*t*/</\u00a0X>;",
  "const v = <X>/*t*/</ //c\nX>;",
  "const v = f <T> / $E; '//';",
  "x = a < b > c; '//';",
  "declare function F() /*c*/: T\n/[//]/.test(s);",
  "const v = <Box<`x${/*c*/ T}`> />;",
  "for (const {x} of /[/*]/.exec(s)) {}",
  "for (const {x} of <X>/*t*/</X>) {}",
  "{ let x = a<b, y\n/[//]/.test(s); }",
  "{ let x: T\n<X>/*t*/</X>; }",
  "const v = class extends f(a < b) {}$G/ $E; '//';",
  "const v = x as A<() => B>$G/ $E; '//';",
  "const v = class extends f('a\\\nb') {}$G/ $E; '//';",
  "const v = a\n  < b && c; '//';",
  "{ let x: () => T\n/[//]/.test(s); }",
  "const v = foo<-1>$G/ $E; '//';",
  "const v = (f)<T>$G/ $E; '//';",
  "const v = (<T extends {}>(p = typeof /[)]/) => p); '//';"
];

const program = jsx => fc.array(
  fc.oneof(
    // an object literal `}` followed by a division: `const v = {} / 2`
    fc.tuple(fc.constantFrom('{}', '{ a: 1 }', '{ a: { b: 1 } }'), gap, expression(jsx), gap)
      .map(([o, g, e, g2]) => `const v = ${o}${g}/ ${e};${g2}\n`),
    // the same after a ternary `:`, inside a block, a case body and next to a label
    fc.tuple(expression(jsx), gap, expression(jsx)).map(([c, g, e]) => `if (a) { const w = ${c} ? b : {}${g}/ ${e}; }\n`),
    fc.tuple(expression(jsx), gap).map(([c, g]) => `switch (a) { case 1: z = ${c} ? b : {}${g}/ 2; break; case 2: {} /[//]/.test(s); }\n`),
    fc.tuple(expression(jsx), gap).map(([c, g]) => `{ ${c} ? a : {} / 2; lbl: {}${g}/[/*]/.test(s); }\n`),
    fc.tuple(expression(jsx), gap).map(([e, g]) => `const v = ${e};${g}\n`),
    fc.tuple(regex, gap).map(([r, g]) => `if (a) ${r}.test(s);${g}\n`),
    // a block `}` followed by a regex
    fc.tuple(fc.constantFrom('if (a) {}', 'function f() {}', 'if (a) { b(); }', 'class C {}', 'async function* g() {}'), gap, regex)
      .map(([block, g, r]) => `${block}${g}${r}.test(s);\n`),
    // a function or class expression `}` followed by division
    fc.tuple(fc.constantFrom('function () {}', 'async function (a = {}) { {} }', 'class extends B { m() {} }', 'function* g() {}',
      'function (): { a: 1 } { return { a: 1 }; }', 'function <U>(p: U = {} as U): Promise<{ a: () => void }> | { b: 2 } { {} }',
      'class extends B<{ a: 1 }> implements I { m(): { a: 1 } { return { a: 1 }; } }'), gap, expression(jsx))
      .map(([fn, g, e]) => `const v = ${fn}${g}/ ${e};\n`),
    fc.tuple(fc.constantFrom('function () {}', 'class {}'), gap, expression(jsx))
      .map(([fn, g, e]) => `f(${fn}${g}/ ${e}, { a: ${fn}${g}/ 2 });\n`),
    fc.constantFrom("x++ / 2; '//'; // c\n", "obj.return / 2; '/*'; // c\n", "{ const of = 4; x = of / 2; '/*'; } // c\n"),
    // shapes from a review of the whole scanner: `$G` is a gap, `$E` an expression
    fc.tuple(fc.constantFrom(...REVIEW_SHAPES.filter(t => jsx || !/<p|<X|< >|<Box/.test(t))), gap, expression(jsx))
      .map(([t, g, e]) => t.replace(/\$G/g, g).replace(/\$E/g, e) + '\n'),
    blockComment.map(c => `${c}\n`),
    lineComment
  ),
  { minLength: 1, maxLength: 5 }
).map(lines => lines.map((line, i) => line.replace('const v =', `const v${i} =`).replace('class C ', `class C${i} `).replace('function f()', `function f${i}()`).replace('function* g()', `function* g${i}()`)).join(''));

const sameAsBabel = (input, file, jsx, typescript = true) => {
  const expected = babelRanges(input, file);
  assert.ok(expected, `the generator produced code Babel cannot parse:\n${input}`);
  assert.deepStrictEqual(candidates(input, jsx, typescript), expected, input);
};

// Scripts that use contextual keywords as names (`const await = 2`). They
// stay apart from the main programs, which use `await` and `yield` as keywords.
// Include script-only `with` alongside the other control statements.
const controlBlocks = [
  'if (x) { BODY }', 'while (x) { BODY }', 'for (;x;) { BODY }',
  'with (x) { BODY }', 'try {} catch (e) { BODY }', 'switch (x) { default: BODY }',
  'foo()\n{ BODY }'
];
const NAMED_KEYWORD_SHAPES = [
  "await$G= 4; x = await / 2 + 1; 'src/foo/*'; run(); /* end */",
  "await += 4; x = await$G/ $E; 'src/foo/*'; /* end */",
  ...controlBlocks.map(block => `async function f(){ ${block.replace('BODY', 'await$G/[//]/;')} }`),
  ...controlBlocks.map(block => `function* g(){ ${block.replace('BODY', 'yield$G/[//]/;')} }`),
  "async function f(){ try {} catch(e){ await$G<p>//t</p>; } }",
  "var await; async function f(){ await$G/[//]/; }",
  "var yield; function* g(){ yield$G<X>/*text*/</X>; }",
  "function f({yield}){ return yield$G/ $E; } '//';",
  "{ const [await] = a; await$G< x > y /*c*/; }",
  "for (yield of$G/[//]/) {}",
  "await$G/ 2 /*c*/;",
  "var await = 2; x = await$G/ $E; '/*';",
  "var yield = 3; x = yield$G/ $E; '//';",
  "function f(await) { return await$G/ 2; } '//';",
  "function await() {} x = await$G/ $E; '/*';",
  "var let = 1; x = let / 2; '//';",
  "var async = 1, get = 2, set = 3, of = 4, type = 5; x = async / get / set / of / type$G/ $E; '/*';",
  "var as = 1, satisfies = 2, static_ = 3; x = as / satisfies$G/ $E; '//';"
];
const namedKeywordProgram = fc.array(
  fc.tuple(fc.constantFrom(...NAMED_KEYWORD_SHAPES), gap, leaf).map(([t, g, e]) => t.replace(/\$G/g, g).replace(/\$E/g, e) + '\n'),
  { minLength: 1, maxLength: 4 }
).map(lines => lines.join(''));

describe('js-scanner property tests against @babel/parser', function() {
  this.timeout(120000);

  it('should return an ordered subset even for incomplete or ambiguous input', () => {
    const source = pieces([...TRICKY, 'await ', '<p>', '</p>', 'as T', '>', '{}', '/[//]/', '\n', '\r', '\u2028'], 80);
    fc.assert(fc.property(source, fc.boolean(), fc.boolean(), (input, jsx, typescript) => {
      candidates(input, jsx, typescript);
    }), { numRuns });
  });

  it('should remove only the original first eligible range or leave the input intact', () => {
    const source = pieces([...TRICKY, 'x://host', '//! note', '/* c */', '/**! doc */', '{} / 2 ', '\n'], 80);
    const flags = fc.record({ jsx: fc.boolean(), typescript: fc.boolean(), line: fc.boolean(),
      block: fc.boolean(), keepProtected: fc.boolean() });
    fc.assert(fc.property(source, flags, (input, flags) => {
      const options = { ...flags, language: 'js-scanner', first: true };
      const before = candidates(input, flags.jsx, flags.typescript);
      const output = strip.parse(input, options).compileScanner(options);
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
        assert.ok(gaps.some(gap => output === prefix + gap + suffix), input);
        return;
      }
      assert.fail('Removed a range without an eligible candidate');
    }), { numRuns });
  });

  it('should preserve the Babel AST across multiline block comments', () => {
    const shape = fc.constantFrom(
      'function f(){ return$Cx; }', 'function* g(){ yield$Cx; }',
      'l: while (x) { continue$Cl; }', 'l: while (x) { break$Cl; }',
      'async$Cx => x', 'a$C++b', 'a$C--b'
    );
    const lines = fc.array(fc.constantFrom('\n', '\r\n', '\r', '\u2028', '\u2029'), { minLength: 1, maxLength: 4 });
    const ast = code => JSON.stringify(parse(code, { attachComment: false }).program,
      (key, value) => key === 'start' || key === 'end' || key === 'loc' ? undefined : value);
    fc.assert(fc.property(shape, lines, (source, breaks) => {
      const input = source.replace('$C', '/*' + breaks.join('text') + '*/');
      const expected = ast(input);
      for (const preserveNewlines of [false, true]) {
        assert.strictEqual(ast(strip(input, { language: 'js-scanner', preserveNewlines })), expected, input);
      }
    }), { numRuns });
  });

  it('should separate tokens only where removing a block comment would merge them', () => {
    const boundary = fc.constantFrom(
      ['typeof', 'value', ' '], ['a +', '+b', ' '], ['a -', '-b', ' '],
      ['1', '.toString()', ' '], ['obj', '.name', ''], ['typeof', '(x)', '']
    );
    fc.assert(fc.property(boundary, blockComment, fc.boolean(), ([a, b, space], comment, template) => {
      const wrap = text => template ? '`${' + text + '}`' : text;
      const input = wrap(a + comment + b);
      assert.strictEqual(strip(input, { language: 'js-scanner' }), wrap(a + (comment.includes('\n') ? '\n' : space) + b));
    }), { numRuns });
  });

  it('should preserve plain JavaScript in script and module mode', () => {
    const shapes = fc.constantFrom(
      'async function f(){x=>x\nawait /[//]/;}', 'function* f(){x=>x\nyield /[//]/;}',
      'async function f(){x?y=>y:await /[//]/;}', 'class C{*#f(){yield /[//]/;}}',
      'let a=()=>{let x},b\n/[//]/;', 'x=class extends class{}{} / 2;',
      'x=class extends f(a=>/[(]/){} / 2;', 'a</**/!/**/--b;', 'a<b()> /[//]/;',
      'x=<x-/**/y/>;', 'x=<A a-/**/b/>;', 'x=()=>({a:1}) / 2;'
    );
    const ast = (code, sourceType) => JSON.stringify(parse(code, {
      sourceType, plugins: ['jsx'], attachComment: false
    }).program, (key, value) => ['start', 'end', 'loc', 'extra'].includes(key) ? undefined : value);
    fc.assert(fc.property(shapes, gap, leaf, (shape, space, value) => {
      const input = shape + space + 'use(' + value + '); // tail';
      sameAsBabel(input, 'generated.js', true, false);
      const output = strip(input, { language: 'js-scanner', jsx: true, typescript: false });
      for (const mode of ['script', 'module']) {
        assert.strictEqual(ast(output, mode), ast(input, mode), input);
      }
    }), { numRuns });
  });

  it('should match Babel before filtering and only drop whole ranges in generated TSX', () => {
    fc.assert(fc.property(program(true), input => sameAsBabel(input, 'generated.tsx', true)), { numRuns });
  });

  it('should match Babel before filtering and only drop whole ranges in generated TypeScript', () => {
    fc.assert(fc.property(program(false), input => sameAsBabel(input, 'generated.ts', false)), { numRuns });
  });

  it('should match Babel before filtering and only drop whole ranges in scripts that use contextual keywords as names', () => {
    fc.assert(fc.property(namedKeywordProgram, input => {
      const expected = babelRanges(input, 'generated.js');
      assert.ok(expected, `the generator produced code Babel cannot parse:\n${input}`);
      assert.deepStrictEqual(candidates(input, true, false), expected, input);
    }), { numRuns });
  });
});
