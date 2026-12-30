import assert from 'node:assert';
import { describe, it } from 'vitest';
import { scanComments } from '../../build/lib/scanner.js';
import { checkSyntax, scan } from '../support/scanner.mts';

describe('strings, templates and regex literals', () => {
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

  it('should capture empty candidates unless the hashbang consumes the entire input', () => {
    const metadata = { captureCandidates: true };
    assert.deepStrictEqual(scanComments('a / b', true, false, metadata), []);
    assert.deepStrictEqual(metadata, { captureCandidates: true, candidates: [] });

    const hashbang = { captureCandidates: true };
    assert.deepStrictEqual(scanComments('#!/bin/node', true, false, hashbang), []);
    assert.deepStrictEqual(hashbang, { captureCandidates: true });
  });

  checkSyntax([
    ['line marker spanning the entire input', '//', ''],
    [
      'spaces around a non-breaking space before a regex',
      'return   \u00a0   /[//]/; // c',
      'return   \u00a0   /[//]/; ',
    ],
    ['last marker in a string', '/* c */ "a//b"; run()', ' "a//b"; run()'],
    ['last marker in a regex', '// c\n/[/*]/.test(x)', '\n/[/*]/.test(x)'],
    ['unterminated final block comment', 'a /* open', 'a /* open'],
    ['nested template', "const t = `a ${ `/* ${'//'} */` } b`; // c\n", "const t = `a ${ `/* ${'//'} */` } b`; \n"],
    ['comment in template expression', 'const t = `a ${ x /* c */ } // not`; // c', 'const t = `a ${ x  } // not`; '],
    ['hashbang', '#!/usr/bin/env node\n// c\nrun();', '#!/usr/bin/env node\n\nrun();'],
  ]);
});
