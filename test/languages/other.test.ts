/*!
 * strip-comments <https://github.com/jonschlinkert/strip-comments>
 *
 * Copyright (c) 2014-2018, Jon Schlinkert.
 * Released under the MIT license.
 */

import assert from 'node:assert';
import { describe, it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

describe('other languages', () => {
  it.each([
    { name: 'ada', title: 'Ada comments', preserveNewlines: true },
    { name: 'apl', title: 'APL comments', preserveNewlines: true },
    { name: 'c', title: 'C comments', preserveNewlines: true },
    { name: 'go', title: 'Go comments while preserving directives', preserveNewlines: true },
    { name: 'AppleScript', title: 'AppleScript comments' },
    { name: 'haskell', title: 'Haskell comments' },
    { name: 'lua', title: 'Lua comments' },
    { name: 'matlab', title: 'MATLAB comments' },
    { name: 'ocaml', title: 'OCaml comments' },
    { name: 'pascal', title: 'Pascal comments' },
    { name: 'php', title: 'PHP comments' },
    { name: 'perl', title: 'Perl comments' },
    { name: 'python', title: 'Python comments' },
    { name: 'ruby', title: 'Ruby comments' },
    { name: 'shebang', title: 'shebang comments' },
    { name: 'sql', title: 'SQL comments' },
    { name: 'swift', title: 'Swift comments' },
  ])('should strip $title', ({ name, preserveNewlines }) => {
    const input = read(`fixtures/other/${name}.txt`);
    const output = read(`expected/other/${name}.txt`);
    const options = preserveNewlines ? { language: name, preserveNewlines } : { language: name };
    const actual = strip(input, options);
    assert.strictEqual(actual, output);
  });
});

describe('Python docstrings and string literals', () => {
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
});
