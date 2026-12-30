import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

const options = { language: 'matlab' };

it('strips matlab comments', () => {
  assert.equal(strip(read('languages/fixtures/matlab-script.txt'), options), read('expected/other/matlab-script.txt'));
});

it.each(["x'", "x.'", "[x y]'", "sprintf('%d', x)", "disp 'a''%b'", 's="a""%b"', 'hold on'])('keeps %s', (code) => {
  assert.equal(strip(code + ' % drop', options), code + ' ');
});
it('respects standalone delimiters, continuations and shell lines', () => {
  const code = '!echo %PATH%\nx=1 ... rest\n +2; %{ note\ny=3;';
  assert.equal(strip(code, options), '!echo %PATH%\nx=1 ...\n +2; \ny=3;');
});
it('handles nested blocks as one comment', () => {
  const block = '%{\n %{\n %}\n%}';
  assert.equal(strip.line(block, options), block);
  assert.equal(strip.block(block + '\n% keep', { ...options, preserveNewlines: true }), '\n\n\n\n% keep');
});
it('scans many transposes in linear time', () => {
  const code = "x' + ".repeat(50000);
  assert.equal(strip(code + '% drop', options), code);
});
it('keeps percent signs in strings', async () => {
  await fc.assert(
    fc.property(fc.string(), (s) => {
      const code = "'" + s.replace(/'/g, "''") + "%'";
      return strip(code + '% drop', options) === code;
    }),
  );
});

it('leaves the rest of a line with ambiguous Octave escapes intact', () => {
  const code = String.raw`error ("foo: \"%s\" is bad", name);`;
  assert.equal(strip(code + '\n% drop', options), code + '\n');
});

it.each(["cellfun(@(x)'%s', c)", "@()'%d'", "case'a%b'", "disp'100%'"])('starts a string in %s', (code) => {
  assert.equal(strip(code + ' % drop', options), code + ' ');
});
it('keeps shell commands after a separator', () => {
  const code = "if x, !echo 50% it's\nend";
  assert.equal(strip(code, options), code);
});
it('keeps percent signs in Octave block comments and return strings', () => {
  const code = "#{\n it's 50%\n#}\nreturn'%d'";
  assert.equal(strip(code, options), code);
});

it('keeps executable Octave tests in column zero', () => {
  const tests = '%!test\n%! assert(true) % keep\n';
  assert.equal(strip(tests + 'x = 1; %! drop', { ...options, preserveNewlines: true }), tests + 'x = 1; ');
});

it('strips emphatic MATLAB comments', () => {
  assert.equal(strip('%!!! 2009/09/25', options), '');
});
