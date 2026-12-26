import assert from 'node:assert';
import { describe, it } from 'vitest';
import { checkCandidates, checkOutput, checkSyntax, scan } from '../support/scanner.mts';

describe('regex or division', () => {
  for (const name of ['int', 'let', 'lex', 'retire', 'apart', '\\u0061wait']) {
    it(`should read division after the identifier ${name}`, () => {
      assert.strictEqual(scan(`${name} / 2 // c`), `${name} / 2 `);
    });
  }

  it('should treat / after an object literal as division', () => {
    const input = "const n = {} / 2; const glob = 'src/foo/*'; const keep = 1;";
    assert.strictEqual(scan(input), input);
    assert.strictEqual(scan('const o = { a: { b: 1 } / 2 /* c */ };'), 'const o = { a: { b: 1 } / 2 /* c */ };');
    assert.strictEqual(scan('const t = `${{ a: 1 } / 2 /* c */}`;'), 'const t = `${{ a: 1 } / 2 /* c */}`;');
  });

  it('should treat / after a block as the start of a regex', () => {
    assert.strictEqual(scan('if (a) {} /[/*]/.test(x); // c\nkeep();'), 'if (a) {} /[/*]/.test(x); \nkeep();');
    assert.strictEqual(scan('function f() {}\n/[//]/.test(x); // c'), 'function f() {}\n/[//]/.test(x); ');
    assert.strictEqual(
      scan('switch (x) { case 1: {} /[//]/.test(x); } // c'),
      'switch (x) { case 1: {} /[//]/.test(x); } ',
    );
    assert.strictEqual(scan('const f = () => {}\n/[//]/.test(x); // c'), 'const f = () => {}\n/[//]/.test(x); ');
  });

  it('should treat {} after a ternary : as an object literal, also inside blocks', () => {
    const input = "if (x) { const n = c ? a : {} / 2; const glob = 'src/foo/*'; const keep = 1; }";
    assert.strictEqual(scan(input), input);
    assert.strictEqual(
      scan('{ const n = c ? d ? 1 : {} / 2 /* k */ : {} / 3 /* k */; }'),
      '{ const n = c ? d ? 1 : {} / 2 /* k */ : {} / 3 /* k */; }',
    );
    assert.strictEqual(
      scan('switch (x) { case 1: y = c ? a : {} / 2 /* k */; break; }'),
      'switch (x) { case 1: y = c ? a : {} / 2 /* k */; break; }',
    );
    assert.strictEqual(
      scan('function f(p?: number): number { return c ? {} / 2 /* k */ : a?.b ?? 0; }', { jsx: false }),
      'function f(p?: number): number { return c ? {} / 2 /* k */ : a?.b ?? 0; }',
    );
  });

  it('should still treat {} after case and labels as a block', () => {
    assert.strictEqual(
      scan('switch (x) { case 1: {} /[//]/.test(x); } // c'),
      'switch (x) { case 1: {} /[//]/.test(x); } ',
    );
    assert.strictEqual(scan('lbl: {} /[//]/.test(x); // c'), 'lbl: {} /[//]/.test(x); ');
    assert.strictEqual(scan('{ c ? a : b; lbl: {} /[//]/.test(x); } // c'), '{ c ? a : b; lbl: {} /[//]/.test(x); } ');
    assert.strictEqual(
      scan('switch (x) { case 1: y = c ? a : b; break; case 2: {} /[//]/.test(x); } // c'),
      'switch (x) { case 1: y = c ? a : b; break; case 2: {} /[//]/.test(x); } ',
    );
  });

  it('should skip a comment that ends in spaces when deciding about a {', () => {
    assert.strictEqual(scan('x(); // c \n{} /[//]/.test(x); // d'), 'x(); \n{} /[//]/.test(x); ');
  });

  it('should treat Unicode spaces between tokens as whitespace', () => {
    assert.strictEqual(scan("x = (a)\u00a0/ 2; const g = 'src/*'; // c"), "x = (a)\u00a0/ 2; const g = 'src/*'; ");
    assert.strictEqual(scan('x = a\u3000/ 2 /* c */;'), 'x = a\u3000/ 2 ;');
  });

  it('should treat an identifier named of as a value outside for-of', () => {
    assert.strictEqual(
      scan("const of = 4; x = of / 2; const g = 'src/*'; // c"),
      "const of = 4; x = of / 2; const g = 'src/*'; ",
    );
    assert.strictEqual(scan('for (const x of /a/.exec(s)) {} // c'), 'for (const x of /a/.exec(s)) {} ');
  });

  it('should treat / after a function or class expression as division', () => {
    const input = "const n = function(){} / 2; const glob = 'src/foo/*';\nrun();";
    assert.strictEqual(scan(input), input);
    assert.strictEqual(scan(input, { jsx: false }), input);
    const forms = [
      'x = async function* g(a = {}, { b }) { { } lbl: {} } / 2 /* c */;',
      'x = class extends B { m() {} } / 2 /* c */;',
      'f(function () {} / 2 /* c */, class {} / 3 /* c */);',
      'o = { a: function () {} / 2 /* c */, b: c ? function () {} / 2 /* c */ : 0 };',
      'x = [function () {} / 2 /* c */];',
      'function g() { return function () {} / 2 /* c */; }',
    ];
    for (const form of forms) assert.strictEqual(scan(form), form, form);
    assert.strictEqual(scan('x = (function () {})() / 2 /* c */;'), 'x = (function () {})() / 2 ;');
  });

  it('should keep a regex after function and class declarations', () => {
    const declarations = [
      'function f() {}',
      'async function f() {}',
      'function* f() {}',
      'class A { m() {} }',
      'export default function () {}',
      'export function f() {}',
      'x = 1\nfunction f() {}',
      '{ function f() {} }',
    ];
    for (const declaration of declarations) {
      const input = `${declaration}\n/[/*]/.test(x); // c`;
      assert.strictEqual(scan(input), `${declaration}\n/[/*]/.test(x); `, declaration);
    }
  });

  checkSyntax([
    [
      'division',
      'const x = a / b / c; // c\nconst y = (a + b) / 2; /* d */',
      'const x = a / b / c; \nconst y = (a + b) / 2; ',
    ],
    ['regex after if (...)', 'if (ready) /[/*]/.test(s); keep(); // c', 'if (ready) /[/*]/.test(s); keep(); '],
    ['postfix ++ then division', "x++ / 2; '/*'; // c", "x++ / 2; '/*'; "],
    ['property named return', "const q = a.return / 2 + '//'; /* c */", "const q = a.return / 2 + '//'; "],
  ]);

  checkCandidates([
    ['optional chaining then division', 'a.js', 'obj?.default / count; const url = "/api/*v1*/"; // c'],
    ['optional chaining keeps comments', 'a.js', 'const n = obj?.default / 2; /* units */'],
    ['comment between . and a keyword-like name', 'a.js', 'const x = foo. /*c*/ default / 2; // tail'],
    ['private name like a keyword', 'a.js', 'class A { #return=4; f(){return this.#return / 2; // hi\n}}'],
    ['for await then regex', 'a.js', 'for await (const path of paths) /[/*]/.test(path);\nsave(); // c'],
    [
      'nested function expression in a default',
      'a.js',
      'const f = function(a=function(){}){} / n; log("/api//v1"); // c',
    ],
    ['comparison then object literal', 'a.js', 'const x = a > {} / n; log("/api//v1"); // c'],
    ['identifier of inside if', 'a.js', 'if (of / 2) log("/api//v1"); // c'],
    ['comparison then regex in JavaScript', 'a.js', 'a<b>/[//]/; x<y>/[/*]/; // c'],
    ['spread then typeof', 'a.js', '[...typeof /[//]/]; // c'],
    ['identifier of in a for header', 'a.js', 'for(of / /[//]/;;); for(of / 2 //c\n;;);'],
    ['for const of then regex', 'a.js', 'for (const x of /[//]/.exec(s)) {} for (const y of /a//**/.exec(s)) {} // c'],
    ['commas inside a declaration initializer', 'a.js', 'const x = [a, b / 2]; const u = "http://x"; // c'],
    ['comparison then a regex starting with a space', 'a.js', 'a<b>/ [/*]/.test(s); // c'],
    ['code point escape then division', 'a.js', 'const v = \\u{61} / 2 /*ok*/'],
    ['comparison then a spaced regex', 'a.js', 'a<b> / [/*]/.test(x);\nrun(); // c'],
    ['regex in a class heritage argument', 'a.js', 'const x = class extends f(/\\)/) {} / 2; //c'],
    ['for const destructuring of a regex', 'a.js', 'for (const {x} of /[/*]/.exec(s)) {} // c'],
    [
      'comparison in a class heritage argument',
      'a.js',
      'const f = class extends f(a < b) {} / /[//]/.test(s); const g = class extends f(a < b) {} / 2 /*c*/',
    ],
    ['comparison then an object literal in JavaScript', 'a.jsx', 'a<b> {} / "///".length; a<b> {} / 2 /*c*/;'],
    ...[
      'x => function(){}',
      'x => class {}',
      'async x => function(){}',
      '(x) => async function(){}',
      'x => /*c*/ function*(){}',
      '(x:T):T => class extends C {}',
      'async(x:T):Promise<T> => function(){}',
      'x => y => function(){}',
    ].map((expr) => [
      expr,
      expr.includes(':') ? 'a.tsx' : 'a.js',
      `const n = ${expr} / 2; const glob = 'src/foo/*'; run(); /* end */`,
    ]),
    ['arrow with block body', 'a.js', 'const f = () => { function g(){} /[//]/.test(s); }; // c'],
    ['JS comparison after computed member', 'a.js', 'arr[0]<T>/[//]/.test(s); // real'],
    ['division after let key', 'a.js', 'const o={let:0,x:1 / 2 /*c*/};'],
    ['regex divisor after let key', 'a.js', 'const o={let:0,x:1 / /[//]/.source.length};'],
    ['class named as', 'a.js', 'class as {} /[//]/;'],
    ['satisfies before standalone block', 'a.js', 'satisfies\n{} /[//]/;'],
    ['heritage named as', 'a.js', 'class C extends as {} /[//]/;'],
    ['regex times identifier after class', 'a.js', 'class as {} /a/*b;'],
    ['real comment after class', 'a.js', 'class as {} /[//]/; /*real*/'],
  ]);
  const division = " / 2; 'x/y//';";

  checkOutput([
    ...['class{}', 'function(){}', 'f(a=>/[(]/)'].map((base) => ['js', 'x=class extends ' + base + '{}' + division]),
  ]);
});
