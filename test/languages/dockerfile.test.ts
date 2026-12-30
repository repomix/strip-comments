import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

const options = { language: 'dockerfile' };

it('strips dockerfile comments', () => {
  assert.equal(strip(read('languages/fixtures/dockerfile.txt'), options), read('expected/other/dockerfile.txt'));
});

it('keeps protected comments', () => {
  const code = '  #! license\n';
  assert.equal(strip(code + '# remove', { ...options, safe: true }), code);
});

it('keeps directives and removes comments between continued arguments', () => {
  const header = '# syntax=x\n# escape=`\n# check=skip=all\nRUN echo `\n';
  assert.equal(strip(header + '  # c\n a # b', options), header + '  \n a # b');
});

it.each([
  'RUN echo $((1<<3))',
  'RUN echo $((1 << 2))',
  'RUN echo 1 << 2',
  'RUN echo <<',
  'RUN cat <<< "a"',
  'RUN echo a<<B',
  'RUN echo <<a<<b',
])('removes comments after %s', (code) => {
  assert.equal(strip(code + '\n# remove', options), code + '\n');
});

it('finds a numbered heredoc after a shift and a here-string', () => {
  const code = 'RUN echo $((1 << 2)) <<< "a" 12<<-END\n# data\n\tEND\n';
  assert.equal(strip(code + '# remove', options), code);
});

it.each(['EOF', '"EOF"', '2EOF'])('keeps a possible body after a separated delimiter %s', (tag) => {
  const input = `RUN cat << ${tag}\n# c`;
  assert.equal(strip(input, options), input);
});

it('keeps the remaining text for a complex delimiter', () => {
  const code = 'RUN 3<<E"OF"\n# data\nEOF\n# keep';
  assert.equal(strip(code, options), code);
});

it('reads several bodies in order', () => {
  const code = "RUN <<-A <<'B'\r\n# a\r\n\tA\r\n# b\r\nB\r\n";
  assert.equal(strip(code + '# c', options), code);
});

it('keeps inline hashes', async () => {
  await fc.assert(
    fc.property(fc.stringMatching(/^[a-z# ]*$/), (s) => {
      const code = `ENV A=b#${s}\n`;
      assert.equal(strip(code + '# c', options), code);
    }),
  );
});

it('consumes a long queue of heredocs once', () => {
  const code = 'RUN' + ' <<A'.repeat(30000) + '\n' + '# x\nA\n'.repeat(30000);
  assert.equal(strip(code + '# c', options), code);
});
