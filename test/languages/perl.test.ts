import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

const options = { language: 'perl' };

it('strips perl comments', () => {
  assert.equal(strip(read('languages/fixtures/perl-script.txt'), options), read('expected/other/perl-script.txt'));
});

it.each([
  "'a\\'#'",
  '"a\\"#"',
  '`#`',
  'q{a{#}b}',
  '(name=>q#value#)',
  'qq#text#',
  'qw(a # b)',
  'qx!#!',
  'm#abc#',
  's#x#y#',
  's{a}{#}',
  'tr/a/#/',
  'y[#][a]',
  'qr{#}',
  '$x =~ /#/',
  '$x / 2',
  'split /#/',
  'check /#/',
  '$x // q{#}',
  'if ($x) { warn $x }\n  /^##/ and next',
  '$#array',
  '$#{ $ref }',
  '$#$ref',
])('keeps %s', (code) => {
  assert.equal(strip(code + '; # drop', options), code + '; ');
});
it('consumes queued and indented heredocs in order', () => {
  const code = 'print <<"A", <<\'B\', <<~C;\r\n#\r\nA\r\n#\r\nB\r\n #\r\n C\r\n';
  assert.equal(strip(code + '# drop', options), code);
});
it.each([
  "my $q = $x{q}; my $z = '} # b';",
  '$x{q} = "}# a";',
  '$x{ y } = "} # a";',
  '$x{s} = $x{m}; print "#";',
  'my %h = (q => " # a", y => "#");',
  'use constant (q, m, s); print "#";',
  'sub m { print "#"; }',
  "print '$#';",
  'sub q; print "#";',
  'rename $x, $y if -s "$base.bs"; print $bs "# bootstrap";',
  "sysread($fh, $data, -s $file); delete $set{'#default'};",
  '$n = time / 2; my $s = "a/# b";',
  "$a++ / 2; $c = '/ # x';",
  "$a-- / 2; $c = '/ # x';",
  "my $x = $y{a}\n  / 2; $c = '/ # x';",
  'return / # /;',
  'grep / # /, @values;',
  '$x =~ m,^#x,;',
  '$x !~ m;#x;;',
  '$x =~ s#/$##;',
  '$n = $x<<8;',
])('resumes comments after %s', (code) => {
  assert.equal(strip(code + ' # e', options), code + ' ');
});

it('does not search a division comment for another slash', () => {
  assert.equal(strip('$n = LENGTH / 2; # half / of # it', options), '$n = LENGTH / 2; ');
});

it.each(['format NAME =', 'format ='])('keeps the body of %s through its terminator', (header) => {
  const code = header + '\r\n@###.##\r\n$x\r\n@<<< # @>>>\r\n$a, $b\r\n.\r\n';
  assert.equal(strip(code + '# end', options), code);
});

it('keeps POD in __DATA__ and removes it in __END__', () => {
  const tail = '\n# data\n=pod\nbody\n=cut\n# more';
  assert.equal(strip('__DATA__' + tail, options), '__DATA__' + tail);
  assert.equal(strip('__END__' + tail, options), '__END__\n# data\n\n# more');
});

it.each(['', '__END__\n# data\n'])('ends unclosed POD at EOF after %s', (prefix) => {
  const code = prefix + '=head1 Example\n\n# body';
  assert.equal(strip.block(code, options), prefix);
  assert.equal(strip.line(code, options), code);
  assert.equal(strip(code, { ...options, preserveNewlines: true }), prefix + '\n\n');
  assert.equal(strip.first(code, options), prefix);
});

it('treats POD starting in column one as a block', () => {
  const doc = '=head1 Title\n# text\n=cut';
  assert.equal(strip.line(doc, options), doc);
  assert.equal(strip.block(doc + '\n# keep', options), '\n# keep');
  assert.equal(strip(doc, { ...options, preserveNewlines: true }), '\n\n');
});
it('scans deep quote nesting in linear time', () => {
  const code = 'q' + '{'.repeat(50000) + '#' + '}'.repeat(50000);
  assert.equal(strip(code + ' # drop', options), code + ' ');
});
it('keeps hashes in quoted text', () => {
  fc.assert(
    fc.property(fc.string(), (s) => {
      const code = 'q{' + s.replace(/[{}\\$]/g, 'x') + ' #}';
      return strip(code + ' # drop', options) === code + ' ';
    }),
  );
});
