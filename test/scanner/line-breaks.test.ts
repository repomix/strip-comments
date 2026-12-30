import assert from 'node:assert';
import { describe, it } from 'vitest';
import { checkCandidates, checkOutput, scan } from '../support/scanner.mts';

describe('line breaks and automatic semicolon insertion', () => {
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

  it('should keep the line break after a block comment, for LF and CRLF alike', () => {
    assert.strictEqual(scan('foo()/* x */\nbar()'), 'foo()\nbar()');
    assert.strictEqual(scan('foo()/* x */\r\nbar()'), 'foo()\r\nbar()');
  });

  it('should keep CRLF line breaks of a removed block comment with preserveNewlines', () => {
    assert.strictEqual(scan('a();/*a\r\nb*/b();', { preserveNewlines: true }), 'a();\r\nb();');
    assert.strictEqual(scan('a();/*a\nb*/b();', { preserveNewlines: true }), 'a();\nb();');
  });

  checkCandidates([
    ['import then regex', 'a.js', 'import "setup"\n/[/*]/.test(path);\nsave(); // c'],
    ['debugger then regex', 'a.js', 'debugger\n/[//]/.test(s); // c'],
    ['let without initializer then regex', 'a.js', 'let x\n/[//]/.test(s); // c'],
    ['break then regex', 'a.js', 'while(x){break\n/[//]/.test(s)} // c'],
    ['return, line break, block', 'a.js', 'function f(){return\n{}\n/[//]/.test(s)} // c'],
    ['hashbang ending in CR', 'a.js', '#!/bin/node\r// hello\nx()'],
    [
      'long return type with CRLF',
      'a.ts',
      'const f = function():' + '\r\n'.repeat(512) + 'number {return 1} / n; log("/api//v1"); // tail',
    ],
    ['comparison over a long gap, LF', 'a.js', 'a<\n' + ' '.repeat(252) + 'b>/[//]/; // c'],
    ['comparison over a long gap, CRLF', 'a.js', 'a<\r\n' + ' '.repeat(252) + 'b>/[//]/; // c'],
    ['! after a line break', 'a.js', 'x\n! /[//]/; // c'],
    ['labeled break then regex', 'a.js', 'L:while(x){break L\n/[//]/;} // c'],
    ['several declared names then regex', 'a.js', 'let a,b\n/[/*]/.test(x); // c'],
    ['long type arguments, LF', 'a.ts', 'fn<T' + '\n'.repeat(33000) + '> / "a///b"; // c'],
    ['long type arguments, CRLF', 'a.ts', 'fn<T' + '\r\n'.repeat(33000) + '> / "a///b"; // c'],
    ['escaped identifier then regex', 'a.js', 'let \\u0061\n/[/*]/.test(s); // c'],
    ['comparison then a declared name', 'a.js', 'let x=a<b,y\n/[//]/; // c'],
    ['comparison then a declared name, TypeScript', 'a.ts', 'let x=a<b,y\n/[//]/; // c'],
    [
      'line continuation in a heritage string, CRLF',
      'a.js',
      "const x = class extends f('a\\\r\nb') {} / /[//]/.test(s); // c",
    ],
    ['comparison continued on the next line', 'a.js', 'const x = a\n  < b && c; /* c */'],
  ]);

  checkOutput([['js', 'let a=()=>{let x},b\n/[//]/']]);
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

  it('should keep one break for adjacent removed comments and respect protected comments', () => {
    const input = 'a/**//*\r\n\n*//*!\n*/b';
    assert.strictEqual(scan(input), 'a\r\nb');
    assert.strictEqual(scan(input, { keepProtected: true }), 'a\r\n/*!\n*/b');
  });
});
