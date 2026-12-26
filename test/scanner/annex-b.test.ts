import assert from 'node:assert';
import { describe, it } from 'vitest';
import { babelRanges } from '../support/differential.mts';
import { checkOutput, scan } from '../support/scanner.mts';

describe('HTML-like comments', () => {
  checkOutput([
    ['js', '<!-- /*\nx();\n/**/', '<!-- /*\nx();\n'],
    ['js', '--> /*\nx();\n/**/', '--> /*\nx();\n'],
  ]);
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
