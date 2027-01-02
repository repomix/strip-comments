import assert from 'node:assert/strict';
import { it } from 'vitest';
import strip from '../../index.js';
import { checkRepeated } from '../support/growth.mts';

const options = { language: 'ruby' };

// Keep the first Ruby input slash-heavy. V8 can optimize a lookbehind
// differently depending on the input it sees first.
it('scans long spaces linearly after a slash-heavy comment', () => {
  strip('# ' + '/'.repeat(300) + '\n', options);
  checkRepeated(options, '     ', '# drop', (input) => strip('x = 1' + input, options));
});

it('should distinguish a Ruby format operator from a percent literal after a method name', () => {
  const input = 'fmt = "%s"\nx = fmt %("ok) #1")';
  assert.equal(strip(input, options), input);
});

it('reads modulo before a one-letter local followed by a comma', () => {
  const input = 'a = r = 5\nf(a %r, "v, #{a}")';
  assert.equal(strip(input, options), input);
});

it('should strip a Ruby comment after a heredoc opener', () => {
  assert.equal(strip('x = <<A # c\ntext\nA', options), 'x = <<A \ntext\nA');
});

it('recognizes a regex on the same line as a Ruby method signature', () => {
  const code = 'def f(x) /#{x}/ end';
  assert.equal(strip(code, options), code);
});

it.each([
  'def f(a=b)=b /#/',
  'def f(a=b)=b <<X\n#\nX',
  'def f(a=b)=b <<X\n=begin\nX',
  'def f(a = b)\n  b /#/\nend',
  'def f a = b\n  b /#/\nend',
  'def f(a: b) = b /#/',
  'def f(a = g(c, b)) = b /#/',
  'def f(a = g(b: 1)) = b /#/',
])('leaves names in default values available as method calls in %s', (input) => {
  assert.equal(strip(input, options), input);
});

it('keeps the percent literal when a later pattern triggers a second pass', () => {
  const code = 'def f(a=b)=b %w[#]\nx /x/';
  assert.equal(strip(code, options), code);
  assert.equal(strip(code + ' #', options), code + ' ');
});

it('keeps data after Ruby __END__', () => {
  const s = '__END__\n# data';
  assert.equal(strip(s, options), s);
});

it('keeps a quoted lowercase Ruby heredoc body', () => {
  const s = "puts <<'html'\n# body\nhtml";
  assert.equal(strip(s, options), s);
});

it('ignores slashes inside interpolation when finding a Ruby regex flag', () => {
  const input = 're = /\n  ^#{Regexp.escape(path.split("/").last)}$\n/x';
  assert.equal(strip(input, options), input);
});

it('recognizes a Ruby quote character across a line boundary', () => {
  const input = 'when ?"\nputs "#{}"';
  assert.equal(strip(input, options), input);
});

it('pairs Ruby percent literals when only the replacement contains a quote', () => {
  const input = 'html.gsub(%r%a+/b%, %q%src="/c%)\nputs "updated=#{id}"';
  assert.equal(strip(input, options), input);
});

it('keeps a Ruby hash character after a multiline pattern', () => {
  const input = 'phone.gsub(/\n  \\d\n/x, ?#)';
  assert.equal(strip(input, options), input);
});

it('keeps a Ruby hash character immediately before a comment', () => {
  assert.equal(strip('a==?##', options), 'a==?#');
});

it('recognizes a parenthesis character before a comment in a parameter default', () => {
  const input = 'def f(a=?(#\n)=0\ndef g(b)=b ?/^#/:0';
  assert.equal(strip(input, options), 'def f(a=?(\n)=0\ndef g(b)=b ?/^#/:0');
});

it('distinguishes a Ruby regex closer from a path segment that looks like flags', () => {
  const input = 'header.match?(/a\ntitle: /)\nputs "docs/ex/#{slug}"';
  assert.equal(strip(input, options), input);
});

it('reads a Ruby regex after an escaped comma in a ternary', () => {
  const input = 'row.split(csv ? ?\\, :/,\\s*/).map { |t| "tags/#{t}" }';
  assert.equal(strip(input, options), input);
});

it('reads a Ruby format operator after a line continuation', () => {
  const input = 'key = "%s" \\\n  %s.strip\nputs "cache.#{key}"';
  assert.equal(strip(input, options), input);
});

it('pairs quotes in consecutive Ruby patterns when the first spans lines', () => {
  const input = 'r = /\na="?b\n/x\nvalue.gsub /["\\\\]/, ""\nputs "name=#{name}"';
  assert.equal(strip(input, options), input);
});

it.each([
  's = <<eom\nname: #{name}\neom\nputs s',
  'def re(s) /([#{s}])/n end',
  'case c\nwhen ?"\n  a\nend\nraise "<#{s}>"',
  'x.to receive(:`)\n`printf #{x}`',
  'def `(cmd)\n  `echo #{cmd}`\nend',
  'def self.re(s = f(")")) /#{s}/ end',
  'obj.`("x")\na./ b\nputs "v=#{b}"',
  'x = [:`, :/, :%, :<<, :"a#{b}", :"#"]',
  'x = { if: /x#/, "end": %q#x# }',
  'call /x#/\ncall / x',
  'call /foo if x#y/',
  'call /a, "x#y"/',
  'def f\n  yield%("ok) #1")\nend',
  'ok = true\nok \\\n  ?"yes #{id}" : "no"',
  'pattern = /[ #]/x',
  's = "value: #$" # still a string"',
  's = %Q<#{f({x: %r{a#{b}}})} # keep>',
  's = "#{f(<<E)}"\n# keep\nE\nputs s',
  's = <<OUT\n#{f(<<IN)}\nOUT\nIN\n# keep\nOUT\nputs s',
  "s = <<'eom'\n#{unterminated\neom\nputs s",
  'x = <<""\n# keep\n\nputs x',
  's = <%= "#{x}" %>\n<%# keep %>',
  's = "#{x}"\n=beginning\n=endless',
])('resumes after %s', (source) => {
  assert.equal(strip(source + ' # drop', options), source + ' ');
});

it.each([
  'n = 4\nn /2 # drop',
  'a, b = 9, 3\nx = a /b# drop',
  'n = 8\nn /= 2 # drop',
  'n = 8\nn %= 3 # drop',
  'items = []\nitems <<name # drop',
  'def f(n)\n n /2 # drop\nend',
  'def f(n:)\n n /2 # drop\nend',
  'def f n\n n /2 # drop\nend',
  'def f((a, b))\n a %("a) # b")\n b %("b) # c")\nend',
  'def f(a = g(x, y), b:)\n b %("b) # c")\nend',
  'def f(a = x&.[](1), b)\n b %("b) # c")\nend',
  'def f(a=x.[],b)=b ?/^#/:0',
  'def f(*a, &b)\n a %("a) # b")\n b %("b) # c")\nend',
  'def f *a, &b\n a %("a) # b")\n b %("b) # c")\nend',
  'items.map { |n| n /2 } # drop',
  'items.map do |n| n /2 # drop\nend',
  'items.each { |fmt| fmt %("a) # b") } # drop',
  'items.each do |name|\n  name /2\nend\nname /#/ # drop',
  'def f(x)\n  x /2\nend\nx /#/ # drop',
  'if a\n  x = 1\nend\nx /2 # drop',
  'items.each do\n  body = 1\nend\nbody <<tag\n# text\ntag\nputs 1 # drop',
])('distinguishes a local variable from a call in %s', (source) => {
  const input = source + '\nputs "v=#{x}" # drop';
  assert.equal(strip(input, options), input.replaceAll('# drop', ''));
});

it('recognizes division before a path in a fragment', () => {
  const input = 'width /2\n"images/banner-#{id}"';
  assert.equal(strip(input, options), input);
});

it('keeps a possible path after an unknown regex flag in a fragment', () => {
  const input = 'obj.x /3\n"a/b#{x}" # drop';
  assert.equal(strip(input, options), input);
});

it.each(['\n', '\r\n'])('reads queued bodies across calls, interpolation and comments with %j', (eol) => {
  const source = [
    'f(<<a, "#{g(<<~b)}", <<-\'c\') # drop',
    ' # a',
    'a',
    ' # b',
    ' b',
    ' # c',
    ' c',
    'puts "#{x}" # drop',
  ].join(eol);
  assert.equal(strip(source, options), source.replaceAll('# drop', ''));
});

it('resumes a string after a heredoc opened in an interpolation', () => {
  const s = 's = "x#{f(<<eom)}\n" # keep\neom\nlast # keep" # drop';
  assert.equal(strip(s, options), s.replace('# drop', ''));
});

it('uses complete column-zero markers for documentation and data', () => {
  const s = 'x=begin\n=begin doc\n=endless\n  =end\n=end doc\n__END__ \n# c\n__END__\r\n# data';
  assert.equal(strip(s, options), 'x=begin\n__END__ \n\n__END__\r\n# data');
});

it('handles deep quoted interpolation and nested percent delimiters without recursion', () => {
  const count = 25000;
  const s = '"#{'.repeat(count) + '%q' + '('.repeat(count) + '# keep' + ')'.repeat(count) + '}"'.repeat(count);
  assert.equal(strip(s + ' # drop', options), s + ' ');
});

it.each(['<<a, ', 'f /a', '%Q(', '#{', '<%=', '{{#x', 'x = "#{', 'do |x| ', 'x ?# '])(
  'bounds repeated probes for %s',
  (unit) => {
    checkRepeated(options, unit, '# drop', (input) => strip(input, options));
  },
);

it('keeps annotations inside extended patterns in every position', () => {
  const body = '/^\n  a # note\n  b # note\n$/x';
  for (const prefix of ['', 'r = ', 'r =\n  ', 'if ', '\n  ', 'return ', 'puts ']) {
    assert.equal(strip(prefix + body + ' # drop', options), prefix + body + ' ');
  }
});

it('keeps hashes inside a multiline character class', () => {
  const source = 're = /[^\n a # keep\n b # keep\n]+/m';
  assert.equal(strip(source + ' # drop', options), source + ' ');
});

it.each([
  'a, b = 9, 3\nx = a /b',
  'ok, err = run\nputs ok ?"yes" : "no"',
  "ok, err = run\nputs ok ?'yes' : 'no'",
  'ok, err = run\nputs ok ?word : other',
  'f = ->(n) { n /2 }',
  'f = ->n { n /2 }',
  'pairs.map { |(n, k)| n /2 }',
  'items.map { _1 /2 }',
  'items.map { it /2 }',
  'for i in 1..3\n p i /2\nend',
  'case v\nin {n:}\n p n /2\nend',
  'begin\n run\nrescue => e\n e /2\nend',
  'n = 9\ndef two = 2\nputs n /two',
  'def m(match) = match\nexpect(x).to match /a#b/',
  'def m\n match = f\n return if match\nend\nexpect(x).to match /a#b/',
  'each do\n match = f\n next unless match\nend\nexpect(x).to match /a#b/',
  'each do\n match = f\n break if match\nend\nexpect(x).to match /a#b/',
  'while f do\n n = 1\nend\nputs n /2',
  'until f do\n n = 1\nend\nputs n /2',
  'for k in xs do\n n = 1\nend\nputs n /2',
  'x = 1.5 /2',
  'x = y > 0.5 ?"a" : "b"',
  'x = y == 1? /a#b/ : 2',
  'str.scan /a+\\(/',
  'scan /a+\\(/',
  'sub /x+"/, "#{x}"',
  'str.sub /x+"/, "#{x}"',
  'x = $, / 2',
  'x = [%,a,/2]',
  'puts \\\n/a#b/',
  'undef :a, /',
  'call /a\nb #{x}/',
  'call /..a\n/u',
  "call /.\n # note\nit's/mx",
  'call? /a\nb # keep\n/',
  'call! /a\nb # keep\n/',
  'x = %r.a#.\n`echo #{x}`',
  'foo.\n/ 2',
  'puts %W@#@name#$!@',
  'puts %!#$!#{x}!',
  'def f(k: "#{match}")\n match /a#b/\nend',
  's = "#{(x\n # keep\n .y)}#"',
])('preserves the expression and the following interpolation in %s', (source) => {
  const code = source + '\nputs "v/#{x}" ';
  assert.equal(strip(code + '# drop', options), code);
});

it('keeps literals after a comment ending in a period', () => {
  const input = '# note.\n%r{#{x}} # drop';
  assert.equal(strip(input, options), '\n%r{#{x}} ');
});

it('keeps the receiver across comments before an operator method', () => {
  const input = 'foo.# c\n# c\n/ 2\nputs "v/#{x}" # c';
  assert.equal(strip(input, options), input.replaceAll('# c', ''));
});
