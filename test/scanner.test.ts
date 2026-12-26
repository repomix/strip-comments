import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'vitest';
import strip from '../index.js';
import compile from '../lib/compile.js';
import type { ScannerTree } from '../lib/scanner.js';
import { scanComments } from '../lib/scanner.js';
import candidates from './support/candidates.mts';
import { babelRanges, compare } from './support/differential.mts';

const scan = (input: string, options?: strip.StripOptions) => strip(input, { language: 'js-scanner', ...options });

describe('js-scanner', () => {
  describe('yamadashy/repomix#2044', () => {
    it('should not cut a URL after an empty string', () => {
      const input = "const a = '';\nconst b = 'https://example.com'; // docs\n";
      assert.strictEqual(scan(input), "const a = '';\nconst b = 'https://example.com'; \n");
    });

    it('should not start a string at a quote inside a regex', () => {
      const input = "const quote = /'/;\nconst url = 'https://example.com'; // trailing\n";
      assert.strictEqual(scan(input), "const quote = /'/;\nconst url = 'https://example.com'; \n");
    });

    it('should not start a comment inside a regex character class', () => {
      const input = 'const re = /[/*]/;\nkeep();\n/* c */\nkeep();\n';
      assert.strictEqual(scan(input), 'const re = /[/*]/;\nkeep();\n\nkeep();\n');
    });

    it('should not start a comment inside a tagged template', () => {
      const input = 'const Box = styled.div`background: url(//cdn.example.com/a.png);`; // c\n';
      assert.strictEqual(scan(input), 'const Box = styled.div`background: url(//cdn.example.com/a.png);`; \n');
    });

    it('should not start a comment inside JSX text', () => {
      const input = 'const e = <p>Docs at https://example.com</p>; // c\n';
      assert.strictEqual(scan(input), 'const e = <p>Docs at https://example.com</p>; \n');
    });

    it('should strip comments after a string ending in an escaped backslash', () => {
      const input = "const BACKSLASH = '\\\\';\n// line comment\n/** block comment */\nconst SPACE = ' ';\n// after\n";
      assert.strictEqual(scan(input), "const BACKSLASH = '\\\\';\n\n\nconst SPACE = ' ';\n\n");
      const dq = 'const B = "\\\\";\n// line comment\nconst S = " ";\n';
      assert.strictEqual(scan(dq), 'const B = "\\\\";\n\nconst S = " ";\n');
    });

    it('should strip comments between an empty string and the next quote', () => {
      const input = "const EMPTY = '';\n/** gone */\nconst SPACE = ' ';\n";
      assert.strictEqual(scan(input), "const EMPTY = '';\n\nconst SPACE = ' ';\n");
    });
  });

  describe('syntax', () => {
    const cases = [
      ['nested template', "const t = `a ${ `/* ${'//'} */` } b`; // c\n", "const t = `a ${ `/* ${'//'} */` } b`; \n"],
      ['comment in template expression', 'const t = `a ${ x /* c */ } // not`; // c', 'const t = `a ${ x  } // not`; '],
      [
        'JSX attribute and text',
        'const e = <a href="//x">see // this /* and */ that</a>; // c\n',
        'const e = <a href="//x">see // this /* and */ that</a>; \n',
      ],
      [
        'JSX expression comment',
        "const e = <div>{/* c */}it's // ok{x /* y */}</div>; // z",
        "const e = <div>{}it's // ok{x }</div>; ",
      ],
      [
        'division',
        'const x = a / b / c; // c\nconst y = (a + b) / 2; /* d */',
        'const x = a / b / c; \nconst y = (a + b) / 2; ',
      ],
      ['regex after if (...)', 'if (ready) /[/*]/.test(s); keep(); // c', 'if (ready) /[/*]/.test(s); keep(); '],
      ['non-null assertion', "const v = a! / b; const w = '/*'; // c", "const v = a! / b; const w = '/*'; "],
      [
        'TSX generic arrow',
        'const f = <T,>(x: T) => x; // c\nconst r = /[/*]/;',
        'const f = <T,>(x: T) => x; \nconst r = /[/*]/;',
      ],
      [
        'TSX extends generic',
        'const f = <T extends object>(x: T) => x; // c\nconst r = /[/*]/;',
        'const f = <T extends object>(x: T) => x; \nconst r = /[/*]/;',
      ],
      ['postfix ++ then division', "x++ / 2; '/*'; // c", "x++ / 2; '/*'; "],
      ['property named return', "const q = a.return / 2 + '//'; /* c */", "const q = a.return / 2 + '//'; "],
      [
        'less-than and JSX',
        "const ok = a < b; const u = 'x'; // c\nconst e = i < n ? <i>//</i> : null; // d",
        "const ok = a < b; const u = 'x'; \nconst e = i < n ? <i>//</i> : null; ",
      ],
      ['hashbang', '#!/usr/bin/env node\n// c\nrun();', '#!/usr/bin/env node\n\nrun();'],
    ];

    for (const [name, input, expected] of cases) {
      it(`should handle ${name}`, () => {
        assert.strictEqual(scan(input), expected);
      });
    }

    it('should treat <T> as a type assertion when jsx is false', () => {
      const input = "const x = <Foo>v; // c\nconst u = 'https://example.com';";
      assert.strictEqual(scan(input, { jsx: false }), "const x = <Foo>v; \nconst u = 'https://example.com';");
    });

    describe('backslash before a line break', () => {
      const cases = [
        ['regex', 'const r = /a\\NL// c\nx; // d'],
        ['string', "const s = 'a\\NL// c';\nx; // d"],
        ['template', 'const t = `a\\NL// c`;\nx; // d'],
      ];

      for (const [name, template] of cases) {
        it(`should give the same result for LF and CRLF in a ${name}`, () => {
          const lf = scan(template.replace('NL', '\n'));
          const crlf = scan(template.replace('NL', '\r\n'));
          assert.strictEqual(crlf, lf.replace('\\\n', '\\\r\n'));
          assert.ok(lf.includes('// c'), lf);
        });
      }
    });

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
      assert.strictEqual(
        scan('{ c ? a : b; lbl: {} /[//]/.test(x); } // c'),
        '{ c ? a : b; lbl: {} /[//]/.test(x); } ',
      );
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

    it('should find the body of a function or class expression after a TypeScript type', () => {
      const input = "const n = function (): { a: 1 } { return { a: 1 } } / 2; const glob = 'src/foo/*'; // c";
      assert.strictEqual(scan(input, { jsx: false }), input.replace(' // c', ' '));
      assert.strictEqual(scan(input), input.replace(' // c', ' '));
      const forms = [
        'x = function <T>(a: T = {} as T, { b }: { b: 1 }): Promise<{ a: () => void }> | { b: 2 } { {} } / 2 /* c */;',
        'x = class extends B<{ a: 1 }> implements I { m(): { a: 1 } { return { a: 1 }; } } / 2 /* c */;',
      ];
      for (const form of forms) assert.strictEqual(scan(form, { jsx: false }), form, form);
    });

    it('should not close JSX type arguments at the > of =>', () => {
      assert.strictEqual(
        scan("const e = <Box<() => void> />; // c\nconst u = 'https://x.io'; // d"),
        "const e = <Box<() => void> />; \nconst u = 'https://x.io'; ",
      );
    });

    it('should tell a generic arrow from an element with the same name', () => {
      assert.strictEqual(
        scan('const f = <T extends unknown>(x: T) => x; // c1\nconst e = <T>hello</T>; // c2'),
        'const f = <T extends unknown>(x: T) => x; \nconst e = <T>hello</T>; ',
      );
      assert.strictEqual(
        scan('const f = <T extends unknown>(x: T): { a: T } => ({ a: x }); // c1\nconst e = <T>hi</T>; // c2'),
        'const f = <T extends unknown>(x: T): { a: T } => ({ a: x }); \nconst e = <T>hi</T>; ',
      );
      assert.strictEqual(
        scan('const e = <Foo extends bar>(hello)</Foo>; // c'),
        'const e = <Foo extends bar>(hello)</Foo>; ',
      );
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

    it('should treat <br extends /> and <br extends disabled /> as JSX elements', () => {
      assert.strictEqual(
        scan("const e = <br extends />; const u = 'https://x.io'; // c"),
        "const e = <br extends />; const u = 'https://x.io'; ",
      );
      assert.strictEqual(
        scan("const f = <br extends disabled />; const u = 'https://x.io'; // c"),
        "const f = <br extends disabled />; const u = 'https://x.io'; ",
      );
    });

    it('should not match a longer closing tag to a generic type parameter', () => {
      const input =
        'const f = <T extends unknown>(x: T) => x; // c1\nconst g = <T>(x: T) => x; // c2\nconst e = <Table><Text>x</Text></Table>; // c3\n';
      assert.strictEqual(
        scan(input),
        'const f = <T extends unknown>(x: T) => x; \nconst g = <T>(x: T) => x; \nconst e = <Table><Text>x</Text></Table>; \n',
      );
    });

    it('should stay linear on many generics without a closing tag', { timeout: 10000 }, () => {
      const lines = [];
      for (let k = 0; k < 50000; k++) lines.push(`const f${k} = <T>(x: T) => x; // c`);
      const start = Date.now();
      const ranges = scanComments(lines.join('\n'), true);
      // the old indexOf per generic took several seconds here
      assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
      assert.strictEqual(ranges.length, 100000);
    });

    it('should keep an unclosed block comment and everything after it', () => {
      const tail = '/* no close\r\nkeep(); // still here';
      assert.strictEqual(scan('/* strip */' + tail), tail);
      assert.deepStrictEqual(scanComments(tail), []);
      assert.strictEqual(scan('/*/'), '/*/');
      assert.strictEqual(scan('x(); // EOF'), 'x(); ');
    });
  });

  describe('review of the whole scanner, round 1', () => {
    // [name, file, input]: the scanner must report exactly Babel's comments
    const cases = [
      ['optional chaining then division', 'a.js', 'obj?.default / count; const url = "/api/*v1*/"; // c'],
      ['optional chaining keeps comments', 'a.js', 'const n = obj?.default / 2; /* units */'],
      ['comment between . and a keyword-like name', 'a.js', 'const x = foo. /*c*/ default / 2; // tail'],
      ['private name like a keyword', 'a.js', 'class A { #return=4; f(){return this.#return / 2; // hi\n}}'],
      ['spread right after the tag name', 'a.jsx', 'const s = <p{...props}>https://example.com</p>;'],
      ['space in a closing tag', 'a.jsx', 'const s = <p>/*hello*/</ p>; // c'],
      ['space after <', 'a.jsx', 'const x = < p>//ok</p>; // c'],
      ['element named const', 'a.jsx', 'const x = <const a>//ok</const>; // c'],
      ['comments in a closing tag', 'a.jsx', 'const s = <p>//ok</p /* > */>; const u="/api//v1"; // c'],
      ['for await then regex', 'a.js', 'for await (const path of paths) /[/*]/.test(path);\nsave(); // c'],
      ['import then regex', 'a.js', 'import "setup"\n/[/*]/.test(path);\nsave(); // c'],
      ['debugger then regex', 'a.js', 'debugger\n/[//]/.test(s); // c'],
      ['let without initializer then regex', 'a.js', 'let x\n/[//]/.test(s); // c'],
      ['break then regex', 'a.js', 'while(x){break\n/[//]/.test(s)} // c'],
      ['return, line break, block', 'a.js', 'function f(){return\n{}\n/[//]/.test(s)} // c'],
      ['type alias then regex', 'a.ts', 'type T = string\n/[//]/.test(s); // c'],
      ['object type alias then regex', 'a.ts', 'type X = {} \n/[//]/.test(s); // c'],
      ['type alias then division on the next line', 'a.ts', 'type T = string\nconst a = b\n/ 2; /* c */'],
      ['instantiation expression then division', 'a.ts', 'const x = fn<T> / n; log("/api//v1"); // c'],
      ['as with type arguments then division', 'a.ts', 'const x = n as Box<T> / d; log("/api//v1"); // c'],
      [
        'nested function expression in a default',
        'a.js',
        'const f = function(a=function(){}){} / n; log("/api//v1"); // c',
      ],
      ['comparison then object literal', 'a.js', 'const x = a > {} / n; log("/api//v1"); // c'],
      ['class with type parameters then regex', 'a.ts', 'class A<T> {}\n/[//]/.test(s); // c'],
      ['identifier of inside if', 'a.js', 'if (of / 2) log("/api//v1"); // c'],
      ['comment in a type parameter list', 'a.tsx', 'const f = <T /* x */,>(x:T)=>x; // hi'],
      ['comment after extends', 'a.tsx', 'const f = <T extends /*c*/ U>(x:T)=>x; // tail'],
      ['hashbang ending in CR', 'a.js', '#!/bin/node\r// hello\nx()'],
      [
        'long return type with CRLF',
        'a.ts',
        'const f = function():' + '\r\n'.repeat(512) + 'number {return 1} / n; log("/api//v1"); // tail',
      ],
      // round 2
      ['comparison then regex in JavaScript', 'a.js', 'a<b>/[//]/; x<y>/[/*]/; // c'],
      ['comparison over a long gap, LF', 'a.js', 'a<\n' + ' '.repeat(252) + 'b>/[//]/; // c'],
      ['comparison over a long gap, CRLF', 'a.js', 'a<\r\n' + ' '.repeat(252) + 'b>/[//]/; // c'],
      ['! after a line break', 'a.js', 'x\n! /[//]/; // c'],
      ['spread then typeof', 'a.js', '[...typeof /[//]/]; // c'],
      ['identifier of in a for header', 'a.js', 'for(of / /[//]/;;); for(of / 2 //c\n;;);'],
      ['labeled break then regex', 'a.js', 'L:while(x){break L\n/[//]/;} // c'],
      ['annotated declaration then regex', 'a.ts', 'let x:T\n/[//]/; // c'],
      ['annotated declaration then division', 'a.ts', 'let x: T, y = a\n/ 2; /* c */ let z: number = a / b; /* d */'],
      ['as with a type literal', 'a.ts', 'x as {} / /[//]/; x as {} / 2 //c'],
      ['as with a string type argument', 'a.ts', 'const a = x as Foo<"a"> / /[//]/.source.length; // c'],
      ['fragment with a space', 'a.jsx', '< >//hi</>; // c'],
      ['closing tag with spaces and comments', 'a.jsx', '<X>//hi< /X>; <X>//hi</ /*c*/ X>; // c'],
      ['element as an attribute value', 'a.tsx', '<X a=<Y>//hi</Y> b="//" />; // c'],
      ['type literal with ; in a generic arrow', 'a.tsx', 'const f=<T extends {a:1;b:2}>(x:T)=>x; //c\n<T></T>; /*d*/'],
      // round 3
      [
        'for const of then regex',
        'a.js',
        'for (const x of /[//]/.exec(s)) {} for (const y of /a//**/.exec(s)) {} // c',
      ],
      ['for let of then JSX', 'a.jsx', 'for (let x of <p>/* text */</p>) {} // c'],
      ['several declared names then regex', 'a.js', 'let a,b\n/[/*]/.test(x); // c'],
      ['commas inside a declaration initializer', 'a.js', 'const x = [a, b / 2]; const u = "http://x"; // c'],
      ['definite assignment then regex', 'a.ts', 'let x!: number\n/[/*]/.test(y); // c'],
      ['comparison then a regex starting with a space', 'a.js', 'a<b>/ [/*]/.test(s); // c'],
      ['object type argument after as', 'a.ts', 'x as Foo<{}> / "a///b"; x as Foo<{}> / 2 /* c */'],
      ['nested type arguments in a declaration', 'a.tsx', 'const x = n as Map<K, Box<V>> / d; log("/api//v1"); // c'],
      ['long type arguments, LF', 'a.ts', 'fn<T' + '\n'.repeat(33000) + '> / "a///b"; // c'],
      ['long type arguments, CRLF', 'a.ts', 'fn<T' + '\r\n'.repeat(33000) + '> / "a///b"; // c'],
      [
        'type alias then a parenthesized line',
        'a.ts',
        'type T = string\n(x) / "a///b"; type U = string\n(x) / 2 /* c */',
      ],
      ['escaped identifier then regex', 'a.js', 'let \\u0061\n/[/*]/.test(s); // c'],
      ['code point escape then division', 'a.js', 'const v = \\u{61} / 2 /*ok*/'],
      ['closing member tag with spaces', 'a.jsx', '<A.B>/* text */</A . B>; // c'],
      ['comment before a tag name', 'a.jsx', '< /*c*/ A>/* text */</A>; // c'],
      ['self-closing tag with a space', 'a.jsx', '<A / >; /* c */'],
      [
        'const type parameter after a long gap, LF',
        'a.tsx',
        'const f = <const T' + ' '.repeat(253) + '\n,>(x = a < b) => x; /* c */',
      ],
      [
        'const type parameter after a long gap, CRLF',
        'a.tsx',
        'const f = <const T' + ' '.repeat(253) + '\r\n,>(x = a < b) => x; /* c */',
      ],
      // round 4
      ['comparison then a spaced regex', 'a.js', 'a<b> / [/*]/.test(x);\nrun(); // c'],
      ['TSX type arguments then division', 'a.tsx', 'const v=f<T>/"a///b"; const w=f<T>/2; // c'],
      ['tuple type annotation then regex', 'a.ts', 'let x: [A,B]\n/[//]/; // c'],
      ['generic type annotation then regex', 'a.ts', 'let x: Foo<A,B>\n/[//]/; // c'],
      ['declared function then regex', 'a.ts', 'declare function f(): string\n/[//]/; // c'],
      [
        'return types end at the body',
        'a.ts',
        'function f(): T {} const y = a / b /* c */; const g = (a): number => a / 2 /* d */;',
      ],
      ['<// inside a comment before JSX', 'a.jsx', '/* <// */ <A>//text</A>; // c'],
      ['fragment with a comment', 'a.jsx', '< /*c*/ >//text</>; // c'],
      ['template type in JSX type arguments', 'a.tsx', 'const x = <Box<`/*abc*/`> />; // c'],
      ['escaped quote in JSX type arguments', 'a.tsx', 'const x = <Box<"a\\"//"> />; // c'],
      ['comments after / in a self-closing tag', 'a.jsx', '<A / /*c*/ >; <B / //d\n>; // e'],
      ['regex in a class heritage argument', 'a.js', 'const x = class extends f(/\\)/) {} / 2; //c'],
      // round 5
      ['Unicode space in a closing tag', 'a.jsx', '<A>/*x*/</\u00a0A>; // c'],
      ['line comment in a closing tag', 'a.jsx', '<A>/*x*/</ //c\nA>; // d'],
      ['long comment in a closing tag, LF', 'a.jsx', '<A>/*x*/</ /*\n' + 'a'.repeat(253) + '*/ A>; // c'],
      ['long comment in a closing tag, CRLF', 'a.jsx', '<A>/*x*/</ /*\r\n' + 'a'.repeat(253) + '*/ A>; // c'],
      ['type arguments after a space', 'a.ts', "f <T> / 'https://a//b'; f <T> / 2 /*ok*/;"],
      ['comparisons that are not type arguments', 'a.ts', 'if (a < b && c > /[//]/.test(s)) {} x = a < b > c; /* c */'],
      ['comment before a return type', 'a.ts', 'declare function f() /*c*/: T\n/[//]/.test(x); // d'],
      ['comment in a template literal type', 'a.tsx', '<Box<`x${/*ok*/ T}`> />; // c'],
      // round 6
      ['for const destructuring of JSX', 'a.jsx', 'for (const {x} of <A>/*text*/</A>) {} // c'],
      ['for const destructuring of a regex', 'a.js', 'for (const {x} of /[/*]/.exec(s)) {} // c'],
      ['comparison then a declared name', 'a.js', 'let x=a<b,y\n/[//]/; // c'],
      ['comparison then a declared name, TypeScript', 'a.ts', 'let x=a<b,y\n/[//]/; // c'],
      ['comparison then a declared name then JSX', 'a.jsx', 'let x=a<b,y\n<A>/*text*/</A>; // c'],
      ['type annotation then JSX', 'a.tsx', 'let x: T\n<A>/*text*/</A>; type B = string\n<B>/*t*/</B>; // c'],
      ['form feed and vertical tab in tags', 'a.jsx', '<A\f>/*text*/</A>; <\u000bB>//txt</B>; // c'],
      [
        'comparison in a class heritage argument',
        'a.js',
        'const f = class extends f(a < b) {} / /[//]/.test(s); const g = class extends f(a < b) {} / 2 /*c*/',
      ],
      ['function type in type arguments', 'a.ts', 'x as A<() => B> / /[//]/.test(s); x as A<() => B> / 2 //hi'],
      [
        'line continuation in a heritage string, CRLF',
        'a.js',
        "const x = class extends f('a\\\r\nb') {} / /[//]/.test(s); // c",
      ],
      ['comparison continued on the next line', 'a.js', 'const x = a\n  < b && c; /* c */'],
      // round 7
      ['function type annotation then regex', 'a.ts', 'let x: () => T\n/[//]/; // c'],
      ['function type annotation then JSX', 'a.tsx', 'let x: () => T\n<A>https://x</A>; // c'],
      ['negative number type argument', 'a.tsx', 'foo<-1> / "a///b".length; f<-1> / 2 //real'],
      ['type arguments after parentheses', 'a.ts', '(f)<T> / /[//]/; (f)<T> / 2 //real'],
      ['comparison then an object literal in JavaScript', 'a.jsx', 'a<b> {} / "///".length; a<b> {} / 2 /*c*/;'],
      [
        'regex after typeof in a generic arrow default',
        'a.tsx',
        'const f = <T extends {}>(x = typeof /[)]/) => x; //ok',
      ],
      [
        'long template in a generic arrow default, LF',
        'a.tsx',
        'const f = <T extends {}>(x = `' + '\n'.repeat(1100) + '`) => x; //ok',
      ],
      [
        'long template in a generic arrow default, CRLF',
        'a.tsx',
        'const f = <T extends {}>(x = `' + '\r\n'.repeat(1100) + '`) => x; //ok',
      ],
      ...[
        'interface F { <T>(x: T): T }',
        'interface F { <T>():T } const v = { a: 1 / 2 /*c*/ };',
        'interface F<X> extends A<X> { a: X; new <T extends X>(x:T): T }',
        'interface F { m?<T>(x: T): T }',
        'type F = { <T>(): T, new <U>(): U };',
        'type F = { nested: { <const T>(x:T): T } };',
        'let x: A & { <T>():T };',
        'function f(x: X | { new <T>():T }){}',
        'declare class C { new<T>() }',
        'declare class C { x: number\nnew<T>(x:T):T }',
        'class C { foo(){} new<T>(x:T):T; new(x:any){return x} }',
        'let a: X & { x:T\nnew<T>(): T };',
        'class C { x =\n typeof <T>(x); // hi</T>; }',
        'class C { x = typeof <T>(x); // hi</T>; }',
        'const x = a < { v: <T>/*keep*/</T> } > b;',
        'const o = { a: [x, <T>/*keep*/</T>] };',
        'declare const x: Array<{ <T>():T }>;',
        'const y = f<{ <T>():T }>();',
        'const o = { x: { v: <T>/*keep*/</T> } };',
        'let f: { <T> /*c*/ (x: T): T };',
        'function f(g: { <T>() }) {}',
        'function f(): { <T>(): T } { throw 0 }',
        'const f = g as { <T>(x:T): T };',
        'abstract class F { abstract new<T>(x:T): T }',
        'class F { m<T>(x:T): T; m(x:any){ return x } }',
        'class F { field: { <T>(): T } }',
        'function f(){ <T>(x)/* text */</T> }',
        'const obj = { x: ok ? <T>(x)/* text */</T> : null };',
        'class F { field = <T>(x)/* text */</T> }',
      ].map((source) => [source, 'a.tsx', source + "\nconst s = '{/* keep */}'; // bye"]),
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
      ['async catch', 'a.js', 'async function f(){ try {} catch (e) { await /[//]/.test(s); } } // c'],
      ['async switch', 'a.js', 'async function f(){ switch (x) { case 1: await /[//]/.test(s); } } // c'],
      ['generator catch', 'a.js', 'function* g(){ try {} catch (e) { yield /[//]/; } } // c'],
      ['generator switch', 'a.js', 'function* g(){ switch (x) { default: yield /[//]/; } } // c'],
      ['async catch then JSX', 'a.js', 'async function f(){ try {} catch (e) { return await <p>//t</p>; } } // c'],
      [
        'call then standalone block in async function',
        'a.js',
        'async function f(){ foo()\n{ await /[//]/.test(s); } } // c',
      ],
      ['call named async then standalone block', 'a.js', 'async function f(){ async()\n{ await /[//]/; } }'],
      ['call then standalone block in generator', 'a.js', 'function* g(){ foo() /*\r\n*/ { yield /[//]/; } } // c'],
      [
        'class method with newline inside generator',
        'a.js',
        'function* g(){ class C { m()\n{ return await / 2 /*c*/; } } }',
      ],
      [
        'object method named switch',
        'a.js',
        'async function f(){ return { switch(await){ return await / 2 /*c*/; } }; }',
      ],
      ['await then product of two regexes', 'a.js', 'await /a/*b*/c/;'],
      ['await then regex divisor', 'a.js', 'await / /[//]/.source.length;'],
      ['await comparison without closing tag', 'a.js', 'await < x > y /*c*/;'],
      ['await paired JSX element', 'a.js', 'await <x>//t</x>;'],
      ...['arr[0]', 'obj?.[x]', 'f()', 'o.name', 'obj?.name', 'fn!', '[fn]', '{}', '"x"', '/abc/', '`x`'].map(
        (expr) => [
          `instantiation after ${expr}`,
          'a.ts',
          `const n = ${expr}<T> / 2; const glob = 'src/foo/*'; run(); /* end */`,
        ],
      ),
      ['computed member with trivia', 'a.tsx', 'const n = arr[0] /*a*/ <T> / /[//]/.source.length;'],
      ['postfix update then comparison', 'a.ts', 'a++<T>/[//]/.test(s); // real'],
      ['JS comparison after computed member', 'a.js', 'arr[0]<T>/[//]/.test(s); // real'],
      ...['await = 4;', 'await += 4;', 'await;', 'await.x;', ''].map((prefix) => [
        `script await after ${prefix || 'no declaration'}`,
        'a.js',
        `${prefix} const n = await / 2 + 1; const glob = 'src/foo/*'; run(); /* end */`,
      ]),
      ['await regex starting with equals', 'a.js', 'await /=[//]/; run(); // real'],
      ['await regex with embedded semicolon and quote', 'a.js', 'await /a+;[//]"/; run(); // real'],
      ['module await after equals regex', 'a.js', 'await /=x/; await /[//]/; run();'],
      ['await with a compound divisor and comment', 'a.js', 'await / 2 + 1 /*c*/;'],
      ['bare await before a slash in a string', 'a.js', "await / 2; '/*'; run(); /*end*/"],
      ['await division assignment', 'a.js', "await /= 4; await / 2; 'src/foo/*'; run(); /*end*/"],
      ['await assignment and async function', 'a.js', 'await = 4; async function f(){await /[//]/;} await / 2 /*c*/;'],
      ['module await after class field', 'a.js', 'class C {await = 4;} await /[//]/;'],
      // contextual keywords used as names
      ['outer await binding and async function', 'a.js', 'var await; async function f(){await /[//]/}'],
      ['await parameter and separate async function', 'a.js', 'function f(await){} async function g(){await /[//]/}'],
      ['parenthesized yield in generator', 'a.js', 'function* f(){(yield); yield /[//]/;}'],
      ['outer yield binding and generator JSX', 'a.js', 'var yield; function* f(){yield <X>/*text*/</X>}'],
      ['parenthesized yield then JSX', 'a.js', 'function* f(){(yield); yield <p>//ok</p>}'],
      ['unbound await in script', 'a.js', 'await / 2 /*c*/;'],
      ['destructured yield parameter', 'a.js', 'function f({yield}){return yield / /[//]/.source.length}'],
      ['array binding then comparison', 'a.js', 'const [await]=a; await < x > y /*c*/;'],
      ['typed await parameter', 'a.ts', 'function f(await:number){return await / 2 /*c*/}'],
      ['await then function declaration', 'a.js', 'await\nfunction f(){} /[//]/;'],
      ['let and await keys', 'a.js', 'const o={let:0,await:1}; await /[//]/;'],
      ['renamed let and await keys', 'a.js', 'const {let:a, await:b}=o; await /[//]/;'],
      ['var key and yield method', 'a.js', 'const o={var:0, yield(){}}; function* f(){yield /[//]/}'],
      ['division after let key', 'a.js', 'const o={let:0,x:1 / 2 /*c*/};'],
      ['regex divisor after let key', 'a.js', 'const o={let:0,x:1 / /[//]/.source.length};'],
      ['let and await in type literal', 'a.ts', 'type T = {let:0,await:1}; await /[//]/;'],
      ['class named as', 'a.js', 'class as {} /[//]/;'],
      ['satisfies before standalone block', 'a.js', 'satisfies\n{} /[//]/;'],
      ['heritage named as', 'a.js', 'class C extends as {} /[//]/;'],
      ['interface named as', 'a.ts', 'interface as {} /[//]/;'],
      ['interface named satisfies before JSX', 'a.tsx', 'interface satisfies {} <p>/*x*/</p>;'],
      ['regex times identifier after class', 'a.js', 'class as {} /a/*b;'],
      ['real comment after class', 'a.js', 'class as {} /[//]/; /*real*/'],
      ['yield as for-of target', 'a.js', 'for (yield of /[//]/) {}'],
      ['await as for-of target', 'a.js', 'for (await of <p>/*x*/</p>) {}'],
      ['void assertion', 'a.ts', 'x as void / 2 /*c*/;'],
      ['await as type name', 'a.ts', 'x satisfies await / 2 /*c*/;'],
      ['regex divisor after void assertion', 'a.ts', 'x as void / /[//]/.source.length;'],
      ['comparison after void assertion', 'a.tsx', 'x as void < y > z /*c*/;'],
      ['namespace named await', 'a.ts', 'namespace await {} /[//]/;'],
      ['enum named yield', 'a.ts', 'enum yield {} /[//]/;'],
      ['return type named is', 'a.ts', 'const f=function():is{} / 2 /*c*/;'],
      ['regex divisor after return type named is', 'a.ts', 'const f=function():is{} / /[//]/.source.length;'],
      ['return type named implements', 'a.ts', 'const f=function():implements{} / 2 /*c*/;'],
      [
        'nested functions restore generator context',
        'a.js',
        'function* g(){function f(yield){return yield / 2 /*c*/} yield /[//]/}',
      ],
      ['async arrow after script binding', 'a.js', 'var await; async x => await /[//]/; await / 2 /*c*/;'],
      ['async arrow in plain function', 'a.js', 'function f(){return async () => await /[//]/}'],
      ['computed generator method', 'a.js', 'var yield; const o={*[key](){yield /[//]/}};'],
      ['async generator method', 'a.js', 'var await, yield; const o={async *g(){await /[//]/; yield /[//]/}};'],
      ['await in a tuple type', 'a.ts', 'type T = [await]; await /[//]/;'],
      ['unbound await before glob', 'a.js', "await / 2; const glob = 'src/foo/*'; keep();"],
      ['class field named await', 'a.js', 'class X {await = 2} await /[//]/;'],
      [
        'plain method nested in async function',
        'a.js',
        'async function f(){const obj={m(await){return await / 2 /*c*/}}}',
      ],
      ['async arrow with return type', 'a.ts', 'function f(){ return async (x: string): Promise<T> => await /[//]/ }'],
      ['await then regex and multiplication', 'a.js', 'await /a/*b; /*real*/'],
      [
        'await declared as a name',
        'a.js',
        "const await = 2; const n = await / 2; const glob = 'src/foo/*'; const keep = 1; // c",
      ],
      [
        'await declared as a name, TypeScript',
        'a.ts',
        "const await = 2; const n = await / 2; const glob = 'src/foo/*'; // c",
      ],
      ['await as a parameter', 'a.js', 'function f(await){ return await / 2 /* c */; }'],
      ['await as a function name', 'a.js', "function await(){} x = await / 2; '//'; // c"],
      ['yield declared as a name', 'a.js', "var yield = 4; x = yield / 2; '/*'; // c"],
      ['top-level await then regex', 'a.js', 'const r = await /[/*]/.exec(s); // c'],
      ['await in an async function then regex', 'a.js', 'async function f(){ return await /[//]/.test(s); } // c'],
      ['yield in a generator then regex', 'a.js', 'function* g(){ yield /[//]/; } // c'],
    ];
    for (const [name, file, input] of cases) {
      it(`should match Babel before filtering: ${name}`, () => {
        assert.deepStrictEqual(candidates(input, !/\.ts$/.test(file), /\.tsx?$/.test(file)), babelRanges(input, file));
      });
    }

    it('should stay linear on repeated ambiguous await expressions', { timeout: 10000 }, () => {
      const input = 'await / a + "["; "x";'.repeat(16000) + '"]"; /x/;';
      const start = Date.now();
      assert.deepStrictEqual(scanComments(input), []);
      assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
    });

    it('should stay linear on repeated // in JSX text on one line', { timeout: 10000 }, () => {
      const start = Date.now();
      assert.deepStrictEqual(scanComments('x = <a>//t</a>; '.repeat(16000), true), []);
      assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
    });

    it('should stay linear on many commas after an unclosed <', { timeout: 10000 }, () => {
      const start = Date.now();
      scanComments('a<' + ' '.repeat(32000) + 'typeof />/' + ',b'.repeat(32000) + ';', true);
      assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
    });

    it('should stay linear on many unclosed /* in JSX text', { timeout: 10000 }, () => {
      const start = Date.now();
      scanComments('<A>/*</A>;'.repeat(64000), true);
      assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
    });

    it('should stay linear on many unclosed block comment openers after <', { timeout: 10000 }, () => {
      const start = Date.now();
      scanComments('<A></A>;"' + '< /*'.repeat(64000) + '";', true);
      assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
    });

    it('should stay linear on class expressions whose heritage holds a regex with a quote', { timeout: 10000 }, () => {
      const start = Date.now();
      scanComments("x=class extends f(/\\'/) {};\n".repeat(32000), true);
      assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
    });

    it('should apply TypeScript-only readings only with the typescript option', () => {
      assert.strictEqual(
        strip('const v = f<T>/2; // c', { language: 'js-scanner', jsx: true, typescript: true }),
        'const v = f<T>/2; // c',
      );
      assert.deepStrictEqual(candidates('const v = f<T>/2; // c', true, true), [18, 22]);
      // JavaScript: `f < T > /2; // c` holds a regex, not a comment
      assert.strictEqual(
        strip('const v = f<T>/2; // c', { language: 'js-scanner', jsx: true }),
        'const v = f<T>/2; // c',
      );
      assert.strictEqual(strip('a<b>/[//]/; // c', { language: 'js-scanner' }), 'a<b>/[//]/; ');
      // jsx: false keeps defaulting to TypeScript
      assert.strictEqual(
        strip('const v = f<T> / n; "//"; // c', { language: 'js-scanner', jsx: false }),
        'const v = f<T> / n; "//"; ',
      );
    });

    it('should stay linear on many closing-tag look-alikes in a string', { timeout: 10000 }, () => {
      const start = Date.now();
      scanComments('<a></a>;"' + '<//'.repeat(64000) + '"; // c', true);
      assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
    });

    it('should stay linear on many object properties named function', { timeout: 10000 }, () => {
      const start = Date.now();
      scanComments('({function:0});'.repeat(50000), true);
      assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
    });

    it('should stay linear when a regex scan keeps failing on one line', { timeout: 10000 }, () => {
      const input = 'obj?.return / "[";x = a; return / "[";'.repeat(20000);
      const start = Date.now();
      scanComments(input, true);
      assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
    });
  });

  describe('typed async and generator bodies', () => {
    const signatures = ['', '<T>', '<T,>', '<T extends U>'];
    const returns = [
      '',
      ': T',
      ': (T | U)',
      ': (T) => T',
      ': Promise<T>',
      ': T | U',
      ': (() => T) | U',
      ': () => T',
      ': (x: T) => T',
      ': (x?: T) => T',
      ': (...xs: T[]) => T',
      ': (x: T) => () => T',
      ': <U>(u: U) => T',
      ': ({x}: {x: T}) => T',
    ];
    for (const jsx of [false, true]) {
      const file = jsx ? 'a.tsx' : 'a.ts';
      const options = { jsx, typescript: true };
      it(`should keep an awaited regex in a typed generic arrow in ${file}`, () => {
        const input = 'const f = async <T,>(x: T): T => { await /[//]/.test(s); }; // c';
        assert.strictEqual(scan(input, options), input.slice(0, -4));
      });
      for (const params of signatures) {
        it(`should match Babel across return types for ${params || 'non-generic'} headers in ${file}`, () => {
          for (const result of returns) {
            const head = `${params}(x: T)${result}`;
            const awaited = 'await /[//]/.test(s)';
            const yielded = 'yield /[//]/.test(s)';
            const bodies = [
              `const f = async ${head} => { ${awaited}; };`,
              `const f = async ${head} => ${awaited};`,
              `async function f${head} { ${awaited}; }`,
              `function* f${head} { ${yielded}; }`,
              `async function* f${head} { ${awaited}; ${yielded}; }`,
              `class C { async f${head} { ${awaited}; } }`,
              `class C { *f${head} { ${yielded}; } }`,
              `class C { async *f${head} { ${awaited}; ${yielded}; } }`,
            ];
            for (const body of bodies) {
              const input = body + ' // c';
              const expected = babelRanges(input, file);
              assert.ok(expected, input);
              assert.deepStrictEqual(scanComments(input, jsx, true), expected, input);
              assert.strictEqual(scan(input, options), body + ' ', input);
            }
          }
        });
      }
    }
  });

  describe('Annex B ambiguity in modules', () => {
    for (const ext of ['js', 'ts', 'tsx']) {
      const options = { jsx: ext !== 'ts', typescript: ext !== 'js' };
      for (const [style, newline] of [
        ['LF', '\n'],
        ['CRLF', '\r\n'],
      ]) {
        const cases = [
          ['template', 'const t = a <!--b ? `\n//x\n` : 0;'],
          ['continued string', "const t = a <!--b ? 'x\\\n//y' : 0;"],
          ['open block', 'const t = a <!--b /*\n//x\n*/ ? 1 : 0;'],
          ['nested template', 'const t = a <!--b ? `x${1}\n/*keep*/` : 0;'],
        ];
        if (options.jsx) cases.push(['JSX text', 'const t = a <!--b ? <p>\n//x\n</p> : null;']);
        for (const [name, source] of cases) {
          it(`should preserve the ${name} after <!-- in ${ext} with ${style}`, () => {
            const input = source.replace(/\n/g, newline);
            assert.ok(babelRanges(input, 'a.' + ext));
            assert.strictEqual(scan(input, options), input);
          });
        }
        it(`should limit the fallback to an ambiguous tail in ${ext} with ${style}`, () => {
          const input = ['a <!--b; /* ok */', 'run(); // bye', 'x <!--b ? `', '//x', '` : 0; // keep'].join(newline);
          assert.strictEqual(scan(input, options), input.replace('// bye', ''));
        });
        it(`should resume after plain HTML lines in ${ext} with ${style}`, () => {
          const input = ['<!-- /*', 'run();', '--> /*', 'keep(); // bye'].join(newline);
          assert.strictEqual(scan(input, options), input.replace('// bye', ''));
        });
      }
    }
  });

  describe('scanner review regressions', () => {
    const division = " / 2; 'x/y//';";
    const cases = [
      ['js', 'async function f(){x=>x\nawait /[//]/}'],
      ['js', 'async function f(){x?y=>y:await /[//]/}'],
      ['js', 'async function f(){x=>x?y:z\nawait /[//]/}'],
      ['js', 'function* f(){x=>x\nyield /[//]/}'],
      ['ts', 'async function f(){let x:()=>T\nawait /[//]/}'],
      ...['#f', '1', '\\u0061', '1e+5', '0x1F', '1n'].map((name) => ['js', `class C{*${name}(){yield /[//]/}}`]),
      ['js', 'let a=()=>{let x},b\n/[//]/'],
      ['js', "const x=()=>await / 'a/g//';"],
      ['js', "const x={f(){return await / 'a/g//';}};"],
      ...['{}', 'function(){}', 'class {}'].map((body) => ['js', 'await\n' + body + division]),
      ...['class{}', 'function(){}', 'f(a=>/[(]/)'].map((base) => ['js', 'x=class extends ' + base + '{}' + division]),
      ...['b()', 'b??c', 'b?c:d', 'b-1'].map((expr) => ['ts', 'a<' + expr + '> /[//]/']),
      ['tsx', 'a<b()> <X>//</X>'],
      ['ts', 'a<b> {}' + division],
      ['ts', 'a << b > (c) > /[//]/.test(s);'],
      ['js', 'async function f(){x=>x\n{await /[//]/}}'],
      ['js', 'async function f(){x=>x\n!await /[//]/}'],
      ['ts', 'class C { f(): string {return await / "x/g//";}}'],
      ['js', "await\n{} / 'a/g//';"],
      ['js', 'await\nfunction(){} / /[//]/.source.length;'],
      ['js', 'await\nclass {} / 2; // tail'],
      ...[
        '{a:1;}',
        '{+readonly [K in U]:K}',
        '{[K in U]+?:K}',
        ' - 1',
        '{m<U=X>():U}',
        '`${`/`}`',
        'A<'.repeat(16) + 'B' + '>'.repeat(16),
        'string | ' + 'a|'.repeat(130) + 'b',
        '`${'.repeat(40) + '"x"' + '}`'.repeat(40),
        '<T extends ' + 'X|'.repeat(140) + 'T>()=>T',
        "'" + 'x'.repeat(3000) + "'",
        'A<'.repeat(90) + 'T' + '>'.repeat(90),
        '1'.repeat(300) + 'e+5',
      ].map((type) => ['ts', 'x as T<' + type + '>' + division]),
      ['js', '<!-- /*\nx();\n/**/', '<!-- /*\nx();\n'],
      ['js', '--> /*\nx();\n/**/', '--> /*\nx();\n'],
      ['js', 'a</**/!/**/--b;run()', 'a< !--b;run()'],
      ['js', 'x=<x-/**/y/>', 'x=<x- y/>'],
      ['js', 'x=<A a-/**/b/>', 'x=<A a- b/>'],
      ['js', 'a-/**/b', 'a-b'],
      ['tsx', 'const f=<T extends A>(a=()=>/[)]/)=>x; //c', 'const f=<T extends A>(a=()=>/[)]/)=>x; '],
    ];
    for (const [ext, input, output = input] of cases) {
      it(`should preserve ${input.slice(0, 60)} in ${ext}`, () => {
        const options = { jsx: ext !== 'ts', typescript: ext !== 'js' };
        assert.deepStrictEqual(candidates(input, options.jsx, options.typescript), babelRanges(input, 'a.' + ext));
        assert.strictEqual(scan(input, options), output);
      });
    }
  });

  describe('nested type arguments before division', () => {
    const types = [
      '<T>(x:T)=>T',
      '<T extends Foo<X>>(x:T)=>T',
      '<T = string>(x:T)=>T',
      '<T extends X = X>(x:T)=>T',
      '<const T>(x:T)=>T',
      '<T>()=><U>(x:U)=>T',
      '<T>()=>Box<<U>()=>T>',
      '<T>(x:<U>()=>U)=>T',
      'new <T>() => T',
      'abstract new <T = string>() => T',
      'Box<new <T>()=>T>',
      'X, <T>(x:T)=>T',
      ' /* c */ <T>(x:T)=>T',
      '[<T>() => T, new <U>()=>U]',
      '<T /* c */>(x:T)=>T',
      '{ <T>(): T; x: number }',
      '{ new <T>(): T }',
      '<T extends {a: T; b: T}>() => T',
      '{ [K in keyof T]+?: T[K] }',
      '{ +readonly [K in keyof T]: T[K] }',
      '{ + readonly [K in keyof T]+ ?: T[K] }',
      'T extends /* c */ -1 ? 1 : 2',
      '1e+5',
      '1e-5',
      '1E5',
      '1E+5',
      '1E-5',
      '0x1F',
      '0b101',
      '0o70',
      '1_000',
      '1_000.00e+1_0',
      '.5e-3',
      '-.5e+3',
      '1.e+5',
      '-1e+3',
      '123n',
      '-123n',
      '0x1fn',
      '0b101n',
      '1_000n',
      'T extends 1e+5 ? X : Y',
      'Foo<Bar<Baz<1e+5>>>',
      'A<'.repeat(20) + 'T' + '>'.repeat(20),
    ];
    for (const jsx of [false, true]) {
      const file = jsx ? 'a.tsx' : 'a.ts';
      for (const type of types) {
        it(`should recognize Size<${type}> in ${file}`, () => {
          const input = `const n = value as Size<${type}> / 2; const glob = 'src/foo/*';\nrun(); /* end */`;
          assert.deepStrictEqual(scanComments(input, jsx, true), babelRanges(input, file));
          assert.ok(scan(input, { jsx, typescript: true }).endsWith("'src/foo/*';\nrun(); "));
        });
      }
      for (const expr of [
        'a << b >>',
        'a << b >',
        'a < e+5 >',
        'a < value1e+5 >',
        'a < 0x1E+5 >',
        'a < b - 1 >',
        'a < b-1 >',
        'a < value1e-5 >',
        'a < 0x1E-5 >',
        'a < (x => x) >',
      ]) {
        it(`should preserve a regex after ${expr} in ${file}`, () => {
          const input = `${expr} /[//]/.test(s); // real`;
          assert.deepStrictEqual(scanComments(input, jsx, true), babelRanges(input, file));
        });
      }
      it(`should recognize an async arrow between comparisons in ${file}`, () => {
        const input = 'function f(){ a < (async x => await /[//]/.test(s)) > 1; } // real';
        assert.deepStrictEqual(scanComments(input, jsx, true), babelRanges(input, file));
      });
      for (const [fn, divisor] of [
        ['async function', 'await /[//]/.test(s)'],
        ['function*', '(yield /[//]/)'],
      ]) {
        it(`should preserve the ${fn} scope through a function type in ${file}`, () => {
          const input = `${fn} f(){ const n = value as Size<<T>()=>T> / ${divisor}; } // real`;
          assert.deepStrictEqual(scanComments(input, jsx, true), babelRanges(input, file));
        });
      }
    }
  });

  describe('top-level await without a declared binding', () => {
    for (const [name, expression] of [
      ['invalid regex flags in a path', "await / 2; 'src/notFlags/[//]'; keep();"],
      ['a quoted comment marker after a semicolon', "await / 2; '/*'; keep();"],
      ['a regex divisor starting with a character class', 'await / /[//]/.source.length;'],
      [
        'division assignment and a slash followed by a digit',
        'await /= 4; await / 2; await / 2 + /[//]/.source.length;',
      ],
      ['a product of regex literals', 'await /a/*b*/c/;'],
    ]) {
      it(`should recognize ${name}`, () => {
        const input = expression + ' /* real */';
        assert.deepStrictEqual(scanComments(input), babelRanges(input, 'a.js'));
        assert.strictEqual(scan(input), expression + ' ');
      });
    }
  });

  describe('line terminators inside block comments', () => {
    for (const [before, after] of [
      ['function f(){ return', 'x; }'],
      ['function* g(){ yield', 'x; }'],
      ['l: while (x) { continue', 'l; }'],
      ['l: while (x) { break', 'l; }'],
      ['async', 'x => x'],
      ['a', '++b'],
      ['throw', 'x;'], // Keep the original line break even in invalid input.
    ]) {
      it(`should retain the line break after ${before}`, () => {
        for (const line of ['\n', '\r\n', '\r', '\u2028', '\u2029']) {
          const input = before + '/*' + line + 'more\n*/' + after;
          assert.strictEqual(scan(input), before + line + after);
          assert.strictEqual(scan(input, { preserveNewlines: true }), before + line + '\n' + after);
        }
      });
    }

    it('should keep one break per removed comment and respect protected comments', () => {
      const input = 'a/**//*\r\n\n*//*!\n*/b';
      assert.strictEqual(scan(input), 'a\r\n\nb');
      assert.strictEqual(scan(input, { keepProtected: true }), 'a\r\n/*!\n*/b');
    });
  });

  describe('token boundaries', () => {
    for (const [input, expected] of [
      ['a</**/!--b; run();', 'a< !--b; run();'],
      ['a<!/**/--b; run();', 'a<! --b; run();'],
      ['\\u{61}/**/in obj;', '\\u{61} in obj;'],
      ['typeof/* note */value', 'typeof value'],
      ['return/*a*//*b*/π', 'return π'],
      ['a +/* n */+b', 'a + +b'],
      ['a -/**/-b', 'a - -b'],
      ['a++/**/+b', 'a+++b'],
      ['a+++/**/+b', 'a+++ +b'],
      ['_1/**/.name', '_1.name'],
      ['a +/**/++b', 'a + ++b'],
      ['x = 1/**/.toString()', 'x = 1 .toString()'],
      ['x1/**/.y', 'x1.y'],
      ['x/**/=y', 'x=y'],
      ['/x//**//**/.test(s)', '/x/.test(s)'],
      ['/x//**/===re', '/x/===re'],
      ['/x//**/in obj', '/x/ in obj'],
      ['a ?/**/.5 : b', 'a ?.5 : b'],
      ['typeof/**/(x)', 'typeof(x)'],
      ['const t = `${typeof/**/x} ${a +/**/+b}`', 'const t = `${typeof x} ${a + +b}`'],
      ['const/**/\\u0061=1', 'const \\u0061=1'],
      ['x/**/ y', 'x y'],
      ['x /**/y', 'x y'],
      ['x/**/', 'x'],
    ]) {
      it(`should preserve token boundaries in ${input}`, () => assert.strictEqual(scan(input), expected));
    }
    it('should produce the same output from ranges and the public CST', () => {
      const input = 'typeof/**/x; a +/**/+b; /*end*/';
      const options = { language: 'js-scanner', line: true, block: true };
      const tree = strip.parse(input, options) as ScannerTree;
      assert.strictEqual(compile(tree, options), scan(input));
    });

    it('should respect retained comments and newlines', () => {
      assert.strictEqual(scan('a/*\r\n*/b', { preserveNewlines: true }), 'a\r\nb');
      assert.strictEqual(scan('a/**//*!b*/c', { keepProtected: true }), 'a/*!b*/c');
      assert.strictEqual(strip.first('a/**//**/b', { language: 'js-scanner' }), 'a/**/b');
    });
  });

  describe('options', () => {
    const input = 'a(); // line\n/* block */\nb(); //! line\n/*! block */\nc();\n';

    it('should strip all comments', () => {
      assert.strictEqual(scan(input), 'a(); \n\nb(); \n\nc();\n');
    });

    it('should strip only block comments with .block', () => {
      assert.strictEqual(strip.block(input, { language: 'js-scanner' }), 'a(); // line\n\nb(); //! line\n\nc();\n');
    });

    it('should strip only line comments with .line', () => {
      assert.strictEqual(
        strip.line(input, { language: 'js-scanner' }),
        'a(); \n/* block */\nb(); \n/*! block */\nc();\n',
      );
    });

    it('should not treat // inside a line-kept comment as anything else', () => {
      assert.strictEqual(strip.block('a(); // x /* y */\nb();', { language: 'js-scanner' }), 'a(); // x /* y */\nb();');
    });

    it('should keep protected comments', () => {
      assert.strictEqual(scan(input, { keepProtected: true }), 'a(); \n\nb(); //! line\n/*! block */\nc();\n');
      assert.strictEqual(
        scan('/*! keep */x(); // end', { keepProtected: true, preserveNewlines: true }),
        '/*! keep */x(); ',
      );
    });

    it('should keep the line break after a block comment, for LF and CRLF alike', () => {
      assert.strictEqual(scan('foo()/* x */\nbar()'), 'foo()\nbar()');
      assert.strictEqual(scan('foo()/* x */\r\nbar()'), 'foo()\r\nbar()');
    });

    it('should keep CRLF line breaks of a removed block comment with preserveNewlines', () => {
      assert.strictEqual(scan('a();/*a\r\nb*/b();', { preserveNewlines: true }), 'a();\r\nb();');
      assert.strictEqual(scan('a();/*a\nb*/b();', { preserveNewlines: true }), 'a();\nb();');
    });

    it('should strip only the first removable comment with .first', () => {
      assert.strictEqual(
        strip.first('//! keep\nx(); // remove\ny(); // stay', { language: 'js-scanner', keepProtected: true }),
        '//! keep\nx(); \ny(); // stay',
      );
      assert.strictEqual(
        strip.first('/*a*/x();/*b*/', { language: 'js-scanner', preserveNewlines: true }),
        'x();/*b*/',
      );
    });

    it('should strip only the first comment', () => {
      assert.strictEqual(
        strip.first(input, { language: 'js-scanner' }),
        'a(); \n/* block */\nb(); //! line\n/*! block */\nc();\n',
      );
    });

    it('should preserve newlines', () => {
      const src = 'a(); /* one\ntwo */ b(); // c\nd();\n';
      assert.strictEqual(scan(src, { preserveNewlines: true }), 'a(); \n b(); \nd();\n');
    });

    it('should return a CST from .parse', () => {
      const cst = strip.parse('a(); // c', { language: 'js-scanner', line: true });
      assert.deepStrictEqual(
        cst.nodes.map((node) => node.type),
        ['text', 'line'],
      );
    });
  });

  describe('adversarial cases', () => {
    const fixture = path.join(import.meta.dirname, 'fixtures/scanner/adversarial.txt');
    const lines = fs.readFileSync(fixture, 'utf8').split('\n').filter(Boolean);
    // An alternative regex could close at the block comment.
    const kept = new Set(['nonNull.ts', 'satisfy.ts', 'div.js']);

    for (const line of lines) {
      const name = line.slice(0, line.indexOf(' '));
      const input = line.slice(name.length + 1) + '\nkeep();\n';

      it(`should not cut code in ${name}`, () => {
        const expected = babelRanges(input, name);
        const actual = scanComments(input, !/\.ts$/.test(name), /\.tsx?$/.test(name));
        assert.ok(expected, 'Babel should parse the case');
        for (let k = 0; k < actual.length; k += 2) {
          const found = expected.some(
            (v, idx) => idx % 2 === 0 && v === actual[k] && expected[idx + 1] === actual[k + 1],
          );
          assert.ok(
            found,
            `removed ${JSON.stringify(input.slice(actual[k], actual[k + 1]))}, which Babel does not see as a comment`,
          );
        }
        assert.deepStrictEqual(actual, kept.has(name) ? [] : expected);
      });
    }
  });

  describe('differential test against @babel/parser', { timeout: 120000 }, () => {
    it('should match Babel on the test fixtures and the installed node_modules', () => {
      const result = compare([
        path.join(import.meta.dirname, 'fixtures'),
        path.join(import.meta.dirname, '../node_modules'),
      ]);
      assert.ok(result.files > 1000, `expected a real corpus, got ${result.files} files`);
      assert.deepStrictEqual(result.mismatches, []);
    });
  });
});
