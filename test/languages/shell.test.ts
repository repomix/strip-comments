import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { comments } from '../support/comments.mts';
import { read } from '../support/read.mts';

const options = { language: 'shell' };

it.each([
  '[[ $l =~ (a;#|b&#) ]]',
  '[[ $x == @(a;#|b&#) ]]',
  '[[ $l =~ ^(#|$) ]] && continue',
  '[[ $l =~ ^[[:space:]]*($|#) ]]',
  '[[ $ref =~ ^(.+)#(.+)$ ]]',
  'for d in ~/.zcompdump(#qN.mh+24); do x; done',
  '[[ $x == (#i)foo ]]',
  'x=${y%%@(#|a)*}; case $x in @(#|b)) z;; esac',
  'echo "${x:-it\'s}"',
  'echo "${x:+don\'t}" "a # b"',
  'echo "${x#\'a"b\'}" "c # d"',
  "echo ${x:-it\\'s}",
  '((cd a; ls) | wc)',
  'x=$((echo a; echo b) | wc)',
  'echo hi |# c',
  'a=(# c',
  'echo <# >#',
  'V="$(sed "s/ #.*//" "$f")"',
  'echo "${x:-" # keep"}" "`echo " # keep"`"',
  'echo ${x#y} ${#x} $# a#b 16#ff \\# a\\ #b',
  "x=$'it\\'s'",
  'cat <<< " # keep"',
  'echo $(true)#word `true`#word $((1))#word',
])('preserves shell words in %s', (code) => {
  assert.equal(strip(code + ' # c', options), code + ' ');
});

it('carries a word or a trailing tab across a continued line', () => {
  const code = 'echo a b\\\n#word\t\\\n';
  assert.equal(strip(code + '# drop', options), code);
});

it('recognizes shell operators and the end of a backtick command', () => {
  for (const c of ';&') assert.equal(strip('echo 1' + c + '# c', options), 'echo 1' + c);
  assert.equal(strip('echo $(# c\ntrue)', options), 'echo $(\ntrue)');
  assert.equal(strip('echo `# c` ok # c', options), 'echo `` ok ');
  assert.equal(strip('echo `a#b # c` ok # c', options), 'echo `a#b ` ok ');
});

it('ignores shifts and commented heredocs', () => {
  const input = '# use cat <<EOF here\nx=$((1<<N))\n((a=(1<<2)))\n# end';
  assert.equal(strip(input, options), '\nx=$((1<<N))\n((a=(1<<2)))\n');
});

it.each([
  'cat <<EOF | (\n# keep\nEOF\ncat\n)',
  'cat <<EOF | ( (\n# keep\nEOF\ncat\n) )',
  "cat <<$'EOF'\n# keep\nEOF",
  'cat <<$"EOF"\n# keep\nEOF',
  '(cat <<EOF) | sh\n# keep\nEOF',
  'diff <(cat <<EOF) x\n# keep\nEOF',
  'x=$(cat <<EOF)\n# keep\nEOF',
  'x="$(cat <<EOF)"\n# keep\nEOF',
  'cat <<A <<B\n# one\nA\n# two\nB',
  'cat <<\\EOF\n# one\nEOF',
  'cat <<END-X\n# one\nEND-X',
  'cat <<-"E"OF.!\n\t# one\n\tEOF.!',
  'x="$(cat <<EOF\n# one\nEOF\n)"',
])('keeps each heredoc body in %s', (code) => {
  for (const eol of ['\n', '\r\n']) {
    const body = code.split('\n').join(eol) + eol;
    assert.equal(strip(body + '# c', options), body);
  }
});

it.each(['$(\n# remove\n:\n)', '`\n# remove\n:\n`', '<(\n# remove\n:\n)'])(
  'defers the outer heredoc across a substitution in %s',
  (substitution) => {
    const input = 'cat <<EOF ' + substitution + '\n# keep\nEOF\n# remove';
    assert.equal(strip(input, options), input.replace(/# remove/g, ''));
  },
);

it('keeps the rest after an unmatched quote or heredoc', () => {
  for (const opener of ["'", '"', 'cat <<EOF']) {
    const input = opener + '\n# keep\n';
    assert.equal(strip(input, options), input);
  }
});

it('scans deep substitutions and many short heredoc lines in linear time', () => {
  const input =
    '"$('.repeat(30000) + 'echo "#"' + ')"'.repeat(30000) + '\ncat <<' + 'A'.repeat(50000) + '\nA'.repeat(50000);
  assert.equal(strip(input, options), input);
});

it('keeps shell text and heredoc data while removing real comments', async () => {
  await fc.assert(
    fc.property(
      fc.string().filter((s) => !s.includes('#')),
      fc.constantFrom("<<'END'", '<<END', '<<-END', '<<E\\\nND'),
      fc.constantFrom('\n', '\r\n'),
      (s, opener, eol) => {
        assert.equal(strip(s, options), s);
        const word = 'echo "$(printf \'%s\' " # keep")" ${x#prefix} ';
        const header = '#!/bin/sh' + eol + word;
        const end = opener === '<<-END' ? '\tEND' : 'END';
        const body = ['', 'cat ' + opener.replace('\n', eol), 'ENDx', '# ' + s + ' data', end, 'echo ok '].join(eol);
        assert.equal(strip(header + '# drop' + body + '# end', options), header + body);
      },
    ),
  );
});

it('matches Python line options and ranges for hash comments', () => {
  const input = '#!/bin/sh\n#* note\n# end';
  for (const fn of [strip, strip.block, strip.line, strip.first]) {
    const flags = { safe: true, keepProtected: true, preserveNewlines: true };
    assert.equal(fn(input, { ...options, ...flags }), fn(input, { language: 'python', ...flags }));
  }
  assert.deepEqual(comments(input, { ...options, line: true }), comments(input, { language: 'python', line: true }));
});

it('strips shell comments around a script', () => {
  assert.equal(strip(read('languages/fixtures/shell.txt'), options), read('expected/other/shell.txt'));
});

it('keeps escaped quotes inside a double-quoted backtick command', () => {
  const code = 'echo "`printf \\"build #42\\"`"';
  assert.equal(strip(code + ' # remove', options), code + ' ');
});

it.each(['EOF\\\n  | cat', 'E\\\nOF', '\\\n  EOF\n'])('joins a continued heredoc delimiter %s', (word) => {
  const code = `cat <<${word}\n# keep\nEOF\n`;
  assert.equal(strip(code + '# remove', options), code);
});

it('folds an odd trailing backslash only in unquoted heredocs', () => {
  for (const tag of ['END', "'END'", '\\END']) {
    for (const count of [1, 2, 3]) {
      const code = `cat <<${tag}\nline${'\\'.repeat(count)}\nEND\n`;
      const expected = tag === 'END' && count % 2 ? '# keep' : '';
      assert.equal(strip(code + '# keep\nEND\n# remove', options), code + expected + '\nEND\n');
    }
  }
});

it.each(['echo [[ <<E', 'cat <<E [['])('keeps heredocs when [[ is an argument in %s', (command) => {
  const code = command + '\n# text\nE\n';
  assert.equal(strip(code + '# remove', options), code);
});
