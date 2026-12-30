import assert from 'node:assert';
import { describe, it } from 'vitest';
import type { ScannerTree } from '../../build/lib/scanner.js';
import strip from '../../index.js';
import { checkOutput, scan } from '../support/scanner.mts';

describe('token boundaries and retained comments', () => {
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
  it('should respect retained comments and newlines', () => {
    assert.strictEqual(scan('a/*\r\n*/b', { preserveNewlines: true }), 'a\r\nb');
    assert.strictEqual(scan('a/**//*!b*/c', { keepProtected: true }), 'a/*!b*/c');
    assert.strictEqual(strip.first('a/**//**/b', { language: 'js-scanner' }), 'a/**/b');
  });
  const input = 'a(); // line\n/* block */\nb(); //! line\n/*! block */\nc();\n';
  it('should keep protected comments', () => {
    assert.strictEqual(scan(input, { keepProtected: true }), 'a(); \n\nb(); //! line\n/*! block */\nc();\n');
    assert.strictEqual(
      scan('/*! keep */x(); // end', { keepProtected: true, preserveNewlines: true }),
      '/*! keep */x(); ',
    );
  });

  it('should preserve newlines', () => {
    const src = 'a(); /* one\ntwo */ b(); // c\nd();\n';
    assert.strictEqual(scan(src, { preserveNewlines: true }), 'a(); \n b(); \nd();\n');
  });

  checkOutput([
    ['js', 'a</**/!/**/--b;run()', 'a< !--b;run()'],
    ['js', 'x=<x-/**/y/>', 'x=<x- y/>'],
    ['js', 'x=<A a-/**/b/>', 'x=<A a- b/>'],
    ['js', 'a-/**/b', 'a-b'],
  ]);
});

describe('js-scanner first removable comment', () => {
  const options = { language: 'js-scanner', typescript: true, first: true };
  const quote = `const isQuote = s => /["']/.test(s); // check\n`;
  for (const tail of [
    'async function Page(): Promise<JSX.Element> { return <p>{name} https://example.org</p>; }',
    'run(); // real',
  ]) {
    it(`should not promote a later range in ${tail}`, () => {
      const input = quote + tail;
      assert.strictEqual(strip(input, options), input);
      assert.strictEqual(strip.first(input, options), input);
      assert.strictEqual(
        (strip.parse(input, options) as ScannerTree).compileScanner({ first: true, line: true, block: true }),
        input,
      );
    });
  }

  it('should apply line, block and protection choices at compile time', () => {
    const input = 'x://!protected\nconst n = {} / 2 /* kept */;\n// later\n/* later */';
    const cst = strip.parse(input, options) as ScannerTree;
    assert.strictEqual(cst.compileScanner({ first: true, line: true }), input);
    assert.strictEqual(cst.compileScanner({ first: true, block: true }), input);
    assert.strictEqual(
      cst.compileScanner({ first: true, line: true, keepProtected: true }),
      input.replace('// later', ''),
    );
    assert.strictEqual(strip(input, { ...options, keepProtected: true }), input);
    assert.strictEqual(strip.block(quote + '/* later */', options), quote);
    assert.strictEqual(strip.line('x = {} / 2 /**! kept */;\n// later', options), 'x = {} / 2 /**! kept */;\n');
    assert.strictEqual(
      strip('x = {} / 2 /**! kept */;\n// later', { ...options, keepProtected: true }),
      'x = {} / 2 /**! kept */;\n',
    );
  });
});
