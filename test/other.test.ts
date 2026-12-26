/*!
 * strip-comments <https://github.com/jonschlinkert/strip-comments>
 *
 * Copyright (c) 2014-2018, Jon Schlinkert.
 * Released under the MIT license.
 */

import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'vitest';
import strip from '../index.js';

const fixture = path.join.bind(path, import.meta.dirname, 'fixtures/other');
const expected = path.join.bind(path, import.meta.dirname, 'expected/other');
const read = (src: string) => fs.readFileSync(src, 'utf-8').replace(/\r*\n/g, '\n');

describe('other languages', () => {
  it('should strip Ada comments', () => {
    const name = 'ada';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name, preserveNewlines: true });
    assert.strictEqual(actual, output);
  });

  it('should strip APL comments', () => {
    const name = 'apl';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name, preserveNewlines: true });
    assert.strictEqual(actual, output);
  });

  it('should strip C comments', () => {
    const name = 'c';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name, preserveNewlines: true });
    assert.strictEqual(actual, output);
  });

  it('should strip Go comments while preserving directives', () => {
    const name = 'go';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name, preserveNewlines: true });
    assert.strictEqual(actual, output);
  });

  it('should strip AppleScript comments', () => {
    const name = 'AppleScript';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name });
    assert.strictEqual(actual, output);
  });

  it('should strip Haskell comments', () => {
    const name = 'haskell';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name });
    assert.strictEqual(actual, output);
  });

  it('should strip Lua comments', () => {
    const name = 'lua';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name });
    assert.strictEqual(actual, output);
  });

  it('should strip MATLAB comments', () => {
    const name = 'matlab';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name });
    assert.strictEqual(actual, output);
  });

  it('should strip OCaml comments', () => {
    const name = 'ocaml';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name });
    assert.strictEqual(actual, output);
  });

  it('should strip Pascal comments', () => {
    const name = 'pascal';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name });
    assert.strictEqual(actual, output);
  });

  it('should strip PHP comments', () => {
    const name = 'php';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name });
    assert.strictEqual(actual, output);
  });

  it('should strip Perl comments', () => {
    const name = 'perl';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name });
    assert.strictEqual(actual, output);
  });

  it('should strip Python comments', () => {
    const name = 'python';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name });
    assert.strictEqual(actual, output);
  });

  it('should strip Python single-quote docstrings', () => {
    const input = "def test():\n    '''docstring'''\n    return True";
    const output = 'def test():\n    \n    return True';
    const actual = strip(input, { language: 'python' });
    assert.strictEqual(actual, output);
  });

  it('should preserve Python string literals with triple quotes', () => {
    const input = 'sql = """SELECT * FROM users"""\nprint(sql)';
    const actual = strip(input, { language: 'python' });
    assert.strictEqual(actual, input);
  });

  it('should preserve Python string literals with single triple quotes', () => {
    const input = "sql = '''SELECT * FROM users'''\nprint(sql)";
    const actual = strip(input, { language: 'python' });
    assert.strictEqual(actual, input);
  });

  it('should handle Python docstrings with mixed quotes inside', () => {
    const input = "def test():\n    '''docstring with \"\"\" inside'''\n    return True";
    const output = 'def test():\n    \n    return True';
    const actual = strip(input, { language: 'python' });
    assert.strictEqual(actual, output);
  });

  it('should preserve multi-line string literals and strip following docstrings', () => {
    const input = `        var = """
        string variable
        """
        """
        docstring
        """`;
    // After stripping docstring, the newline and indentation before it remain
    const output = `        var = """
        string variable
        """
        `;
    const actual = strip(input, { language: 'python' });
    assert.strictEqual(actual, output);
  });

  it('should preserve multi-line string literals with single quotes', () => {
    const input = `        var = '''
        string variable
        '''
        '''
        docstring
        '''`;
    // After stripping docstring, the newline and indentation before it remain
    const output = `        var = '''
        string variable
        '''
        `;
    const actual = strip(input, { language: 'python' });
    assert.strictEqual(actual, output);
  });

  it('should strip Ruby comments', () => {
    const name = 'ruby';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name });
    assert.strictEqual(actual, output);
  });

  it('should strip shebang comments', () => {
    const name = 'shebang';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name });
    assert.strictEqual(actual, output);
  });

  it('should strip SQL comments', () => {
    const name = 'sql';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name });
    assert.strictEqual(actual, output);
  });

  it('should strip Swift comments', () => {
    const name = 'swift';
    const input = read(fixture(`${name}.txt`));
    const output = read(expected(`${name}.txt`));
    const actual = strip(input, { language: name });
    assert.strictEqual(actual, output);
  });
});
