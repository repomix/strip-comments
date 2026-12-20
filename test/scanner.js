'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const strip = require('../index');
const { scanComments } = require('../lib/scanner');
const { babelRanges, compare } = require('./support/differential');

const scan = (input, options) => strip(input, { language: 'js-scanner', ...options });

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
      assert.strictEqual(scan(input), 'const re = /[/*]/;\nkeep();\nkeep();\n');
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
      assert.strictEqual(scan(input), "const BACKSLASH = '\\\\';\n\nconst SPACE = ' ';\n\n");
      const dq = 'const B = "\\\\";\n// line comment\nconst S = " ";\n';
      assert.strictEqual(scan(dq), 'const B = "\\\\";\n\nconst S = " ";\n');
    });

    it('should strip comments between an empty string and the next quote', () => {
      const input = "const EMPTY = '';\n/** gone */\nconst SPACE = ' ';\n";
      assert.strictEqual(scan(input), "const EMPTY = '';\nconst SPACE = ' ';\n");
    });
  });

  describe('syntax', () => {
    const cases = [
      ['nested template', 'const t = `a ${ `/* ${\'//\'} */` } b`; // c\n', 'const t = `a ${ `/* ${\'//\'} */` } b`; \n'],
      ['comment in template expression', 'const t = `a ${ x /* c */ } // not`; // c', 'const t = `a ${ x  } // not`; '],
      ['JSX attribute and text', 'const e = <a href="//x">see // this /* and */ that</a>; // c\n', 'const e = <a href="//x">see // this /* and */ that</a>; \n'],
      ['JSX expression comment', 'const e = <div>{/* c */}it\'s // ok{x /* y */}</div>; // z', 'const e = <div>{}it\'s // ok{x }</div>; '],
      ['division', 'const x = a / b / c; // c\nconst y = (a + b) / 2; /* d */', 'const x = a / b / c; \nconst y = (a + b) / 2; '],
      ['regex after if (...)', 'if (ready) /[/*]/.test(s); keep(); // c', 'if (ready) /[/*]/.test(s); keep(); '],
      ['non-null assertion', 'const v = a! / b; const w = \'/*\'; // c', 'const v = a! / b; const w = \'/*\'; '],
      ['TSX generic arrow', 'const f = <T,>(x: T) => x; // c\nconst r = /[/*]/;', 'const f = <T,>(x: T) => x; \nconst r = /[/*]/;'],
      ['TSX extends generic', 'const f = <T extends object>(x: T) => x; // c\nconst r = /[/*]/;', 'const f = <T extends object>(x: T) => x; \nconst r = /[/*]/;'],
      ['postfix ++ then division', 'x++ / 2; \'/*\'; // c', 'x++ / 2; \'/*\'; '],
      ['property named return', 'const q = a.return / 2 + \'//\'; /* c */', 'const q = a.return / 2 + \'//\'; '],
      ['less-than and JSX', 'const ok = a < b; const u = \'x\'; // c\nconst e = i < n ? <i>//</i> : null; // d', 'const ok = a < b; const u = \'x\'; \nconst e = i < n ? <i>//</i> : null; '],
      ['hashbang', '#!/usr/bin/env node\n// c\nrun();', '#!/usr/bin/env node\n\nrun();']
    ];

    for (const [name, input, expected] of cases) {
      it(`should handle ${name}`, () => {
        assert.strictEqual(scan(input), expected);
      });
    }

    it('should treat <T> as a type assertion when jsx is false', () => {
      const input = 'const x = <Foo>v; // c\nconst u = \'https://example.com\';';
      assert.strictEqual(scan(input, { jsx: false }), 'const x = <Foo>v; \nconst u = \'https://example.com\';');
    });

    describe('backslash before a line break', () => {
      const cases = [
        ['regex', 'const r = /a\\NL// c\nx; // d'],
        ['string', "const s = 'a\\NL// c';\nx; // d"],
        ['template', 'const t = `a\\NL// c`;\nx; // d']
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
      assert.strictEqual(scan('const o = { a: { b: 1 } / 2 /* c */ };'), 'const o = { a: { b: 1 } / 2  };');
      assert.strictEqual(scan('const t = `${{ a: 1 } / 2 /* c */}`;'), 'const t = `${{ a: 1 } / 2 }`;');
    });

    it('should treat / after a block as the start of a regex', () => {
      assert.strictEqual(scan('if (a) {} /[/*]/.test(x); // c\nkeep();'), 'if (a) {} /[/*]/.test(x); \nkeep();');
      assert.strictEqual(scan('function f() {}\n/[//]/.test(x); // c'), 'function f() {}\n/[//]/.test(x); ');
      assert.strictEqual(scan('switch (x) { case 1: {} /[//]/.test(x); } // c'), 'switch (x) { case 1: {} /[//]/.test(x); } ');
      assert.strictEqual(scan('const f = () => {}\n/[//]/.test(x); // c'), 'const f = () => {}\n/[//]/.test(x); ');
    });

    it('should treat {} after a ternary : as an object literal, also inside blocks', () => {
      const input = "if (x) { const n = c ? a : {} / 2; const glob = 'src/foo/*'; const keep = 1; }";
      assert.strictEqual(scan(input), input);
      assert.strictEqual(scan('{ const n = c ? d ? 1 : {} / 2 /* k */ : {} / 3 /* k */; }'), '{ const n = c ? d ? 1 : {} / 2  : {} / 3 ; }');
      assert.strictEqual(scan('switch (x) { case 1: y = c ? a : {} / 2 /* k */; break; }'), 'switch (x) { case 1: y = c ? a : {} / 2 ; break; }');
      assert.strictEqual(scan('function f(p?: number): number { return c ? {} / 2 /* k */ : a?.b ?? 0; }', { jsx: false }), 'function f(p?: number): number { return c ? {} / 2  : a?.b ?? 0; }');
    });

    it('should still treat {} after case and labels as a block', () => {
      assert.strictEqual(scan('switch (x) { case 1: {} /[//]/.test(x); } // c'), 'switch (x) { case 1: {} /[//]/.test(x); } ');
      assert.strictEqual(scan('lbl: {} /[//]/.test(x); // c'), 'lbl: {} /[//]/.test(x); ');
      assert.strictEqual(scan('{ c ? a : b; lbl: {} /[//]/.test(x); } // c'), '{ c ? a : b; lbl: {} /[//]/.test(x); } ');
      assert.strictEqual(scan('switch (x) { case 1: y = c ? a : b; break; case 2: {} /[//]/.test(x); } // c'), 'switch (x) { case 1: y = c ? a : b; break; case 2: {} /[//]/.test(x); } ');
    });

    it('should skip a comment that ends in spaces when deciding about a {', () => {
      assert.strictEqual(scan('x(); // c \n{} /[//]/.test(x); // d'), 'x(); \n{} /[//]/.test(x); ');
    });

    it('should treat Unicode spaces between tokens as whitespace', () => {
      assert.strictEqual(scan("x = (a)\u00a0/ 2; const g = 'src/*'; // c"), "x = (a)\u00a0/ 2; const g = 'src/*'; ");
      assert.strictEqual(scan("x = a\u3000/ 2 /* c */;"), "x = a\u3000/ 2 ;");
    });

    it('should treat an identifier named of as a value outside for-of', () => {
      assert.strictEqual(scan("const of = 4; x = of / 2; const g = 'src/*'; // c"), "const of = 4; x = of / 2; const g = 'src/*'; ");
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
        'x = (function () {})() / 2 /* c */;',
        'function g() { return function () {} / 2 /* c */; }'
      ];
      for (const form of forms) assert.strictEqual(scan(form), form.replace(/ \/\* c \*\//g, ' '), form);
    });

    it('should find the body of a function or class expression after a TypeScript type', () => {
      const input = "const n = function (): { a: 1 } { return { a: 1 } } / 2; const glob = 'src/foo/*'; // c";
      assert.strictEqual(scan(input, { jsx: false }), input.replace(' // c', ' '));
      assert.strictEqual(scan(input), input.replace(' // c', ' '));
      const forms = [
        'x = function <T>(a: T = {} as T, { b }: { b: 1 }): Promise<{ a: () => void }> | { b: 2 } { {} } / 2 /* c */;',
        'x = class extends B<{ a: 1 }> implements I { m(): { a: 1 } { return { a: 1 }; } } / 2 /* c */;'
      ];
      for (const form of forms) assert.strictEqual(scan(form, { jsx: false }), form.replace(' /* c */', ' '), form);
    });

    it('should not close JSX type arguments at the > of =>', () => {
      assert.strictEqual(scan("const e = <Box<() => void> />; // c\nconst u = 'https://x.io'; // d"), "const e = <Box<() => void> />; \nconst u = 'https://x.io'; ");
    });

    it('should tell a generic arrow from an element with the same name', () => {
      assert.strictEqual(scan('const f = <T extends unknown>(x: T) => x; // c1\nconst e = <T>hello</T>; // c2'), 'const f = <T extends unknown>(x: T) => x; \nconst e = <T>hello</T>; ');
      assert.strictEqual(scan('const f = <T extends unknown>(x: T): { a: T } => ({ a: x }); // c1\nconst e = <T>hi</T>; // c2'), 'const f = <T extends unknown>(x: T): { a: T } => ({ a: x }); \nconst e = <T>hi</T>; ');
      assert.strictEqual(scan('const e = <Foo extends bar>(hello)</Foo>; // c'), 'const e = <Foo extends bar>(hello)</Foo>; ');
    });

    it('should keep a regex after function and class declarations', () => {
      const declarations = ['function f() {}', 'async function f() {}', 'function* f() {}', 'class A { m() {} }',
        'export default function () {}', 'export function f() {}', 'x = 1\nfunction f() {}', '{ function f() {} }'];
      for (const declaration of declarations) {
        const input = `${declaration}\n/[/*]/.test(x); // c`;
        assert.strictEqual(scan(input), `${declaration}\n/[/*]/.test(x); `, declaration);
      }
    });

    it('should treat <br extends /> and <br extends disabled /> as JSX elements', () => {
      assert.strictEqual(scan("const e = <br extends />; const u = 'https://x.io'; // c"), "const e = <br extends />; const u = 'https://x.io'; ");
      assert.strictEqual(scan("const f = <br extends disabled />; const u = 'https://x.io'; // c"), "const f = <br extends disabled />; const u = 'https://x.io'; ");
    });

    it('should not match a longer closing tag to a generic type parameter', () => {
      const input = 'const f = <T extends unknown>(x: T) => x; // c1\nconst g = <T>(x: T) => x; // c2\nconst e = <Table><Text>x</Text></Table>; // c3\n';
      assert.strictEqual(scan(input), 'const f = <T extends unknown>(x: T) => x; \nconst g = <T>(x: T) => x; \nconst e = <Table><Text>x</Text></Table>; \n');
    });

    it('should stay linear on many generics without a closing tag', function() {
      this.timeout(10000);
      const lines = [];
      for (let k = 0; k < 50000; k++) lines.push(`const f${k} = <T>(x: T) => x; // c`);
      const start = Date.now();
      const ranges = scanComments(lines.join('\n'), true);
      // the old indexOf per generic took several seconds here
      assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
      assert.strictEqual(ranges.length, 100000);
    });

    it('should work on unclosed block comments', () => {
      assert.strictEqual(scan("'foo'; /* I am invalid "), "'foo'; ");
    });
  });

  describe('options', () => {
    const input = "a(); // line\n/* block */\nb(); //! line\n/*! block */\nc();\n";

    it('should strip all comments', () => {
      assert.strictEqual(scan(input), 'a(); \nb(); \nc();\n');
    });

    it('should strip only block comments with .block', () => {
      assert.strictEqual(strip.block(input, { language: 'js-scanner' }), 'a(); // line\nb(); //! line\nc();\n');
    });

    it('should strip only line comments with .line', () => {
      assert.strictEqual(strip.line(input, { language: 'js-scanner' }), 'a(); \n/* block */\nb(); \n/*! block */\nc();\n');
    });

    it('should not treat // inside a line-kept comment as anything else', () => {
      assert.strictEqual(strip.block('a(); // x /* y */\nb();', { language: 'js-scanner' }), 'a(); // x /* y */\nb();');
    });

    it('should keep protected comments', () => {
      assert.strictEqual(scan(input, { keepProtected: true }), 'a(); \nb(); //! line\n/*! block */\nc();\n');
    });

    it('should strip only the first comment', () => {
      assert.strictEqual(strip.first(input, { language: 'js-scanner' }), 'a(); \n/* block */\nb(); //! line\n/*! block */\nc();\n');
    });

    it('should preserve newlines', () => {
      const src = 'a(); /* one\ntwo */ b(); // c\nd();\n';
      assert.strictEqual(scan(src, { preserveNewlines: true }), 'a(); \n b(); \nd();\n');
    });

    it('should return a CST from .parse', () => {
      const cst = strip.parse('a(); // c', { language: 'js-scanner', line: true });
      assert.deepStrictEqual(cst.nodes.map(node => node.type), ['text', 'line']);
    });
  });

  describe('adversarial cases', () => {
    const fixture = path.join(__dirname, 'fixtures/scanner/adversarial.txt');
    const lines = fs.readFileSync(fixture, 'utf8').split('\n').filter(Boolean);
    // Babel finds a comment here that the scanner keeps (safe direction).
    const kept = new Set(['satisfy.ts']);

    for (const line of lines) {
      const name = line.slice(0, line.indexOf(' '));
      const input = line.slice(name.length + 1) + '\nkeep();\n';

      it(`should not cut code in ${name}`, () => {
        const expected = babelRanges(input, name);
        const actual = scanComments(input, !/\.ts$/.test(name));
        assert.ok(expected, 'Babel should parse the case');
        for (let k = 0; k < actual.length; k += 2) {
          const found = expected.some((v, idx) => idx % 2 === 0 && v === actual[k] && expected[idx + 1] === actual[k + 1]);
          assert.ok(found, `removed ${JSON.stringify(input.slice(actual[k], actual[k + 1]))}, which Babel does not see as a comment`);
        }
        if (!kept.has(name)) assert.deepStrictEqual(actual, expected);
      });
    }
  });

  describe('differential test against @babel/parser', function() {
    this.timeout(120000);

    it('should match Babel on the test fixtures and the installed node_modules', () => {
      const result = compare([path.join(__dirname, 'fixtures'), path.join(__dirname, '../node_modules')]);
      assert.ok(result.files > 1000, `expected a real corpus, got ${result.files} files`);
      assert.deepStrictEqual(result.mismatches, []);
    });
  });
});
