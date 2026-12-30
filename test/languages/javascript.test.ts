/*!
 * strip-comments <https://github.com/jonschlinkert/strip-comments>
 *
 * Copyright (c) 2014-2018, Jon Schlinkert.
 * Released under the MIT license.
 */

import assert from 'node:assert';
import { describe, expect, it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

describe('JavaScript comments', () => {
  it('should strip all comments', () => {
    const actual = strip("'foo'; // this is a comment\n/* me too */ var abc = 'xyz';");
    assert.strictEqual(actual, "'foo'; \n var abc = 'xyz';");
  });

  it('should leave unclosed (invalid) blocks intact', () => {
    const input = "'foo'; /* I am invalid ";
    assert.strictEqual(strip(input), input);
  });

  it('should not mistake escaped slashes for comments', () => {
    // see https://github.com/jonschlinkert/extract-comments/issues/12
    const expected = "'foo/bar'.replace(/o\\//, 'g')";
    const actual = strip.line(expected);
    assert.deepEqual(actual, expected);
  });

  // see https://github.com/jonschlinkert/strip-comments/issues/21
  it('should not strip non-comments in quoted strings', () => {
    const expected = read('fixtures/quoted-strings.js');
    const actual = strip(expected);
    assert.equal(actual, expected);
  });

  // see https://github.com/jonschlinkert/strip-comments/issues/18
  it('should not hang on unclosed comments', () => {
    const expected = "if (accept == 'video/*') {";
    const actual = strip(expected);
    // fails because using `esprima` under the hood
    assert.equal(actual, expected);
  });

  it('should not mangle json', () => {
    const expected = read('../package.json');
    const before = JSON.parse(expected);
    const res = strip(expected);
    const after = JSON.parse(res);
    assert.deepEqual(before, after);
  });

  it('should strip all but not `/*/`', () => {
    const actual = strip("/* I will be stripped */\nvar path = '/this/should/*/not/be/stripped';");
    const expected = "var path = '/this/should/*/not/be/stripped';";
    assert.strictEqual(actual, expected);
  });

  it('should strip all but not globstars `/**/*` #1', () => {
    const actual = strip("var path = './do/not/strip/globs/**/*.js';");
    const expected = "var path = './do/not/strip/globs/**/*.js';";
    assert.strictEqual(actual, expected);
  });

  it('should strip all but not globstars `/**/` #2 and `//!` line comments (safe: true)', () => {
    const actual = strip("var partPath = './path/*/to/scripts/**/'; //! line comment", { safe: true });
    const expected = "var partPath = './path/*/to/scripts/**/'; //! line comment";
    assert.strictEqual(actual, expected);
  });

  it('should strip all but not `/*/*something` from anywhere', () => {
    const actual = strip("var partPath = './path/*/*something/test.txt';");
    const expected = "var partPath = './path/*/*something/test.txt';";
    assert.strictEqual(actual, expected);
  });

  it('should strip all but not `/*/*something/*.js` from anywhere (globstar-like)', () => {
    const actual = strip("var partPath = './path/*/*something/*.js';");
    const expected = "var partPath = './path/*/*something/*.js';";
    assert.strictEqual(actual, expected);
  });

  it('should leave alone code without any comments', () => {
    const fixture = read('fixtures/no-comment.js');
    const actual = strip(fixture);
    const expected = fixture;
    assert.strictEqual(actual, expected);
  });

  // see https://github.com/jonschlinkert/strip-comments/issues/73
  it('should handle empty block comments /**/', () => {
    const actual = strip('hello/**/ world');
    const expected = 'hello world';
    assert.strictEqual(actual, expected);
  });

  // see https://github.com/jonschlinkert/strip-comments/issues/69
  it('should handle /* within block comments', () => {
    const input = `export interface A {
  b: boolean;

  /**
   * /*
   */
  c: boolean;
}`;
    const actual = strip(input);
    assert(actual.includes('c: boolean;'), 'should preserve code after comment with /* inside');
  });

  // see https://github.com/jonschlinkert/strip-comments/issues/27
  it('should not break on comments that are substrings of a later comment', () => {
    const actual = strip(
      ['// this is a substring', '// this is a substring of a larger comment', 'someCode();', 'someMoreCode();'].join(
        '\n',
      ),
    );
    const expected = ['', '', 'someCode();', 'someMoreCode();'].join('\n');
    assert.strictEqual(actual, expected);
  });
});

describe('JavaScript language names', () => {
  const names = ['javascript', 'js', 'jsx', 'ts', 'typescript', 'tsx'];

  it.each(names)('should tell comments from regexes, templates and quotes in %s', (language) => {
    for (const code of ['const re = /[/*]/;', 'const s = `// ${a}`;', `const q = s => /["']/.test(s);\nrun();`]) {
      expect(strip(code + '\n// c', { language })).toBe(code + '\n');
    }
    expect(strip('return/* c */value', { language })).toBe('return value');
  });

  it('should not accept the misspelled 2.x alias', () => {
    expect(() => strip('', { language: 'typscript' })).toThrow('Language "typscript" is not supported');
  });

  it('should read JSX except in ts and typescript, unless the options say otherwise', () => {
    const jsx = '<a>// text</a>; // c';
    const assertion = 'const a = <T>{};\nrun(); // c';
    for (const language of names) {
      const ts = language === 'ts' || language === 'typescript';
      if (ts) expect(strip(assertion, { language })).toBe('const a = <T>{};\nrun(); ');
      else expect(strip(jsx, { language })).toContain('// text');
      expect(strip(assertion, { language, jsx: false })).toBe('const a = <T>{};\nrun(); ');
      expect(strip(jsx, { language, jsx: true })).toContain('// text');
    }
    // f<T> are type arguments in TypeScript. JavaScript reads a regex here.
    expect(strip('a<b>/[//]/; // c', { typescript: false })).toBe('a<b>/[//]/; ');
  });

  it('should keep protected comments with preserveNewlines', () => {
    const input = '/*! a\n */\nx();\n/* b\n */\n';
    expect(strip(input, { keepProtected: true, preserveNewlines: true })).toBe('/*! a\n */\nx();\n\n\n');
  });
});

describe('JavaScript line breaks', () => {
  it.each([
    ['at the start of a line', 'a();\n/* c */\nb();', 'a();\nb();'],
    ['of a multiline comment on its own lines', 'a()\n  /**\n   * c\n   */\n  b()', 'a()\n    b()'],
    ['after a semicolon', 'a(); /* c\n */\nb();', 'a(); b();'],
    ['after a comma', 'f(a, /* c */\n  b)', 'f(a,   b)'],
    ['before a closing bracket', 'f((a/*: T<\n  U> */)\n)', 'f((a)\n)'],
    ['before a property', 'a /* c */\n  .b()', 'a   .b()'],
    ['but only one line feed', 'a(); /* c */\n\nb();', 'a(); \nb();'],
    ['but not CRLF', 'a(); /* c */\r\nb();', 'a(); \r\nb();'],
    ['between adjacent comments', '/* a */\n/* b */\nx', 'x'],
  ])('should drop the break as in 2.x %s', (_, input, expected) => {
    expect(strip(input)).toBe(expected);
    expect(strip.block(input)).toBe(expected);
    expect(strip.line(input, { block: true })).toBe(expected);
  });

  it.each([
    ['after a call', 'a() /* c */\nb()', 'a() \nb()'],
    ['after return', 'function f() { return /*\n*/ x }', 'function f() { return \n x }'],
    ['once around a multiline comment', 'a() /* c\n */\nb()', 'a() \nb()'],
    ['before an increment', 'a /* b */\n++c', 'a \n++c'],
    ['before a number after return', 'function f() { return /* c\n */ .5 }', 'function f() { return \n .5 }'],
    ['before a number after a name', 'x = y /* c */\n.5.toFixed()', 'x = y \n.5.toFixed()'],
    ['before a later comment', 'a() /* b */ /* c */\nd()', 'a()  \nd()'],
    ['before an HTML close marker', ';/* c */\n--> d', ';\n--> d'],
    ['before an HTML close marker after a multiline comment', ';/* c\n */ --> d', ';\n --> d'],
  ])('should keep a break that can end a statement %s', (_, input, expected) => {
    expect(strip(input)).toBe(expected);
  });

  it('should keep every break with js-scanner', () => {
    expect(strip('a();\n/* c\n */\nb();', { language: 'js-scanner' })).toBe('a();\n\n\nb();');
  });

  it('should separate tokens after dropping a line break', () => {
    expect(strip('a < /* c */\n<T>b', { language: 'ts' })).toBe('a < <T>b');
    expect(strip('a </* c */\n<T>b', { language: 'ts' })).toBe('a < <T>b');
  });
});

describe('JavaScript performance', () => {
  it('should finish scanning repeated URL patterns within the timeout', { timeout: 500 }, () => {
    const actual = strip(`
      console.log(tpl\`
        123
      \`);
      ${Array(10).fill('console.log(/^http:\\/\\//.test("1"));').join('\n')}\n
      ${Array(100).fill('console.log("1");').join('\n')}\n
    `);
    const expected = actual;
    assert.strictEqual(actual, expected);
  });
});
