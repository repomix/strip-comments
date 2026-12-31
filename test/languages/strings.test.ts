import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';

// Each fragment must survive intact, including near misses of its closing
// delimiter. Insert real comments containing quotes to catch a shifted end.
const cStrings = ['case\'"\': x("DATA//");', '"" "DATA/*"', 'L"DATA\\"//"'];
const literals: [string, string, string[]][] = [
  ['c', '// "', cStrings],
  ['cpp', '// "', [...cStrings, "1'000 + 2", 'u8R"tag(DATA)ta" // raw)tag"']],
  ['java', '// "', ['"DATA\\"//"', '"" + "DATA/*"', '"""\nDATA" // text\n"""']],
  ['csharp', '// "', ['@"DATA ""\n//"', '$"{d["//"]} DATA"', '$$"""DATA {{d["//"]}} //"""']],
  ['go', '// "', ['"DATA\\"//"', '`DATA\n/* raw */`', '//go:embed x/*\nvar data FS']],
  ['rust', '// "', ["&'a str", 'br##"x"# // raw"##', 'r#"DATA " //"#', '"DATA\n/*"']],
  ['swift', '// "', ['#"DATA " //"#', '##/x//y/##', '"\\(f("//")) DATA"']],
  ['python', '# "', ['x = r"DATA#"', 'x = f"{d["#"]} DATA"', 'x = """DATA\n# keep"""', "run(\n  '''# DATA'''\n)"]],
  [
    'php',
    '# "',
    [
      '#[Attr("DATA#")]',
      '"{$d["//"]} DATA"',
      "<<<'TAG'\nTAGGED # DATA\nTAG;",
      '<<<TAG\n# DATA\nTAG;',
      '?># DATA <?php',
    ],
  ],
  ['css', '/* " */', ['url(https://host/DATA/*x*/)', 'URL(DATA\\)/*x*/)', 'content:"DATA\\"/*"']],
  ['sass', '// "', ['url(//host/DATA)', 'url(#{asset("DATA(2)//")})']],
  ['less', '// "', ['url(//host/DATA)', '`/[/*]/.test("DATA")`']],
  [
    'sql',
    '-- "',
    [
      "SELECT N'--DATA''--'",
      "SELECT q'[It's DATA -- text]'",
      "SELECT x LIKE 'DATA' ESCAPE '\\'",
      "SELECT 'DATA-- text'",
    ],
  ],
  ['ruby', '# "', ['x = %q(DATA (x) #)', 'x = %q#DATA#', 'x = n / 2', "a.gsub /'DATA/, '_'", 's.split /DATA#x/']],
];

it.each(literals)('preserves %s literals across comment boundaries', async (language, comment, forms) => {
  const text = fc.array(fc.constantFrom('x', 'é', '雪', '😀'), { maxLength: 6 }).map((xs) => xs.join(''));
  const fragment = fc.tuple(fc.constantFrom(...forms), text).map(([form, body]) => form.replace('DATA', body));
  await fc.assert(
    fc.property(fc.array(fragment, { minLength: 1, maxLength: 4 }), fc.constantFrom('\n', '\r\n'), (parts, eol) => {
      const lines = parts.map((part) => part.replaceAll('\n', eol) + ' ');
      if (language === 'php') lines[0] = '<?php ' + lines[0];
      // A block close can consume the following LF in the default mode.
      const gap = comment.startsWith('/*') ? ' ' : eol;
      const input = lines.map((line) => line + comment).join(gap);
      const expected = lines.join(gap);
      assert.equal(strip(input, { language, preserveNewlines: true }), expected);
      assert.equal(strip.first(input, { language }), lines[0] + input.slice(lines[0].length + comment.length));
    }),
  );
});

it('keeps PHP attributes and ends line comments at CRLF, closing tags and EOF', () => {
  const input = '<?php\r\n#[Attr]\r\n$x = 1; // c\r\n# c ?>text<?php // last';
  assert.equal(strip(input, { language: 'php' }), '<?php\r\n#[Attr]\r\n$x = 1; \r\n?>text<?php ');
});

function examples(language: string, cases: string[][]) {
  for (const [input, expected] of cases) {
    it(`${language} keeps literal text in ${input}`, () => {
      assert.equal(strip(input, { language }), expected);
      assert.equal(strip(input, { language, keepProtected: true }), expected);
    });
  }
}

for (const language of ['c', 'cpp']) {
  examples(language, [
    [`case'"': x("//"); // c`, `case'"': x("//"); `],
    [`u8'"'; L'"'; x("//"); // c`, `u8'"'; L'"'; x("//"); `],
    [
      "0xFE'DC; 0x1.AB'CDp0; 1'000'000; 0.123'456; 1e+1'0; // c",
      "0xFE'DC; 0x1.AB'CDp0; 1'000'000; 0.123'456; 1e+1'0; ",
    ],
  ]);
}

examples('c', [
  ['"" "//" // c', '"" "//" '],
  ['L"/*" "\\\\" // c', 'L"/*" "\\\\" '],
  ['/* C:\\*/ int x;', ' int x;'],
]);
examples('cpp', [
  ['u8R"tag(" // keep)tag"; // c', 'u8R"tag(" // keep)tag"; '],
  ["1'000 // c", "1'000 "],
]);
examples('java', [['"""\n"// keep"\n""" // c', '"""\n"// keep"\n""" ']]);
examples('go', [
  ['//go:embed all:x/*\nvar x FS // c', '//go:embed all:x/*\nvar x FS '],
  ['`a\n/* keep */` // c', '`a\n/* keep */` '],
]);

function trailingComment(language: string, marker: string) {
  it(`${language} recognizes a line comment after a quoted string`, () => {
    const input = '"x" ' + marker + ' c';
    assert.equal(strip.line(input, { language }), '"x" ');
    assert.equal(strip.block(input, { language }), input);
  });
}
for (const language of ['c', 'cpp', 'java', 'go']) trailingComment(language, '//');

trailingComment('python', '#');
it('keeps the line state across a bare CR after a Python docstring', () => {
  const options = { language: 'python' };
  assert.equal(strip('"""one"""\r"""two"""', options), '"""two"""');
  assert.equal(strip('"""one\n"""\r"""two"""', options), '');
});
it('ignores brackets and quotes in retained Python comments', () => {
  const input = '# ( """\n"""doc"""\nrun( # )\n    """keep"""\n)';
  assert.equal(strip.block(input, { language: 'python' }), input.replace('"""doc"""\n', ''));
});
for (const argument of ['db', '"# not a comment"']) {
  it(`keeps a Python triple-quoted argument after ${argument} and a trailing comment`, () => {
    const options = { language: 'python' };
    const input = `run(\n    ${argument}, # main\n    '''SELECT 1''' # SQL\n)`;
    assert.equal(strip(input, options), `run(\n    ${argument}, \n    '''SELECT 1''' \n)`);
    assert.equal(strip.block(input, options), input);
    assert.equal(strip.first(input, options), `run(\n    ${argument}, \n    '''SELECT 1''' # SQL\n)`);
  });
}

examples('python', [
  ['data = {"sql": # query goes here ->\n    """SELECT 1""" # SQL\n}', 'data = {"sql": \n    """SELECT 1""" \n}'],
  ['data = {"sql":\n    """SELECT 1"""\n}', 'data = {"sql":\n    """SELECT 1"""\n}'],
  ['run(\n """a"""\n """b"""\n """c"""\n)', 'run(\n """a"""\n """b"""\n """c"""\n)'],
  ['x = \\\n    """value""" # c', 'x = \\\n    """value""" '],
  ['x = \\\r\n    """value""" # c', 'x = \\\r\n    """value""" '],
  ['# header (\n# note \\\n"""module"""\nx = 1', '\n\n\nx = 1'],
  ['def f(a, b=(1, 2)):\n    """doc"""\n    pass', 'def f(a, b=(1, 2)):\n    pass'],
  ['class A(B[C]):\n    """doc"""; pass', 'class A(B[C]):\n    ; pass'],
  ['x = "(" + f"{d["["]} (" # {\n"""doc"""', 'x = "(" + f"{d["["]} (" \n'],
  [')\n"""doc"""', ')\n'],
  ['x = (\n"""keep"""', 'x = (\n"""keep"""'],
  ['# Author <user@example.org>\n\n"""doc"""\nx = 1 # c', '\n\nx = 1 '],
  ['call(\n  # URL/\n  """# keep"""\n)', 'call(\n  \n  """# keep"""\n)'],
  ['x = f"{d["#key"]}" # c', 'x = f"{d["#key"]}" '],
  ['x = t"{{ {d["#key"]} }}" # c', 'x = t"{{ {d["#key"]} }}" '],
  ['print(f"{addr:#x}")  # c1\nd = {"a": 1}  # c2\ny = 2  # c3\n', 'print(f"{addr:#x}")  \nd = {"a": 1}  \ny = 2  \n'],
  [
    's = f"""{addr:#x}"""\nd = {}\nv = g("""\n# keep\n""")\n# c2\n',
    's = f"""{addr:#x}"""\nd = {}\nv = g("""\n# keep\n""")\n\n',
  ],
  [`print(f"{name:'>10}")  # c1\nd = {"a": 1}  # c2\n`, `print(f"{name:'>10}")  # c1\nd = {"a": 1}  \n`],
  ['f"{(\n d["#key"]\n)} # keep" # c', 'f"{(\n d["#key"]\n)} # keep" '],
  ['call(\n  """a # b"""\n) # c', 'call(\n  """a # b"""\n) '],
  ['b"" b"#" # c', 'b"" b"#" '],
]);
it.skip('should ignore quotes and braces inside Python interpolation comments', () => {
  assert.equal(strip('f"{x # } " {\n} # keep" # c', { language: 'python' }), 'f"{x # } " {\n} # keep" ');
});
it('keeps docstrings when stripping only Python line comments', () => {
  assert.equal(strip.line('"""doc # x"""\nx = 1 # c\n', { language: 'python' }), '"""doc # x"""\nx = 1 \n');
});

for (const language of ['rust', 'kotlin', 'dart']) {
  trailingComment(language, '//');
  examples(language, [['/* a /* b */ c */x', 'x']]);
}
examples('rust', [
  ["fn f<'a>(x: &'a str) {} // c", "fn f<'a>(x: &'a str) {} "],
  [`let c = '"'; let s = r#"a " // keep"#; // c`, `let c = '"'; let s = r#"a " // keep"#; `],
]);
examples('kotlin', [
  ['"""\n" // keep\n""" // c', '"""\n" // keep\n""" '],
  ['"${m["//"]}" // c', '"${m["//"]}" '],
  ['"${x /* } " /* { */ */} // keep" // c', '"${x /* } " /* { */ */} // keep" '],
]);
examples('dart', [
  ["r'a\\' // c", "r'a\\' "],
  ["'''\n// keep\n''' // c", "'''\n// keep\n''' "],
  ['"${x // } " {\n} // keep" // c', '"${x // } " {\n} // keep" '],
]);
it('balances deeply nested strings without recursion', () => {
  const input = '"${'.repeat(50000) + 'x' + '}"'.repeat(50000);
  assert.equal(strip(input + '// c', { language: 'kotlin' }), input);
});
it('counts each newline once in deeply nested blocks', () => {
  const input = '/*\n'.repeat(20000) + '*/'.repeat(20000);
  assert.equal(strip(input, { language: 'rust', preserveNewlines: true, keepProtected: true }), '\n'.repeat(20000));
});

for (const language of ['swift', 'csharp']) trailingComment(language, '//');
examples('swift', [
  ['let r = ##/"/#//"/##', 'let r = ##/"/#//"/##'],
  ['let r = ##/"/#//"/## // c', 'let r = ##/"/#//"/## '],
  ['let url = #/https?://[^ ]+/# // c', 'let url = #/https?://[^ ]+/# '],
  ['a = #"x"#/* c */ + "/#abc//text"', 'a = #"x"# + "/#abc//text"'],
  ['let url = #/https?:\\/\\/[^ ]+/# // c', 'let url = #/https?:\\/\\/[^ ]+/# '],
  ['#"a " // keep"# // c', '#"a " // keep"# '],
  ['"""\n" // keep\n""" // c', '"""\n" // keep\n""" '],
  ['"\\(f("//")) // keep" // c', '"\\(f("//")) // keep" '],
]);
examples('csharp', [
  ['@"C:\\"; "//"; // c', '@"C:\\"; "//"; '],
  ['@"a "" // keep" // c', '@"a "" // keep" '],
  ['$"{d["//"]}" // c', '$"{d["//"]}" '],
  ['$$"""{{d["//"]}} // keep""" // c', '$$"""{{d["//"]}} // keep""" '],
]);
it('handles raw delimiters up to sixteen characters', () => {
  const hashes = '#'.repeat(16);
  const quotes = '"'.repeat(16);
  for (const [language, start, end] of [
    ['rust', 'r' + hashes + '"', '"' + hashes],
    ['swift', hashes + '"', '"' + hashes],
    ['csharp', quotes, quotes],
  ]) {
    const input = start + 'a " // keep ' + end;
    assert.equal(strip(input + ' // c', { language }), input + ' ');
  }
});
it('preserves line counts in deeply nested Swift blocks', () => {
  const input = '/*\n'.repeat(20000) + '*/'.repeat(20000);
  assert.equal(strip(input, { language: 'swift', preserveNewlines: true, keepProtected: true }), '\n'.repeat(20000));
});

trailingComment('php', '//');
examples('php', [
  ['$a; // c\n', '$a; \n'],
  ['$a; ?> // c', '$a; ?> '],
  ['# title <?php // c ?> // keep <?php # end', '# title <?php ?> // keep <?php '],
  ['<?php echo "{$d["//"]}"; // c', '<?php echo "{$d["//"]}"; '],
  ["<<<'TAG'\n  # keep\n  TAGGED // keep\n  TAG; // c", "<<<'TAG'\n  # keep\n  TAGGED // keep\n  TAG; "],
  [
    '<?php\r\n$x = <<<TAG\r\nfoo\u2028TAG //keep\r\nTAG;\r\n// c',
    '<?php\r\n$x = <<<TAG\r\nfoo\u2028TAG //keep\r\nTAG;\r\n',
  ],
]);
it('reads long PHP labels literally', () => {
  const tag = 'T'.repeat(70000);
  const input = '<<<' + tag + '\n# keep\n' + tag + '; ';
  assert.equal(strip(input + '// c', { language: 'php' }), input);
});

trailingComment('ruby', '#');
examples('ruby', [
  [
    'case ch\nwhen ?"\n  read_until ?"\nend\n# report\nwarn "line=#{n}"',
    'case ch\nwhen ?"\n  read_until ?"\nend\n\nwarn "line=#{n}"',
  ],
  ['SPECIAL = [?", ?#, ?%]', 'SPECIAL = [?", ?#, ?%]'],
  ['at_exit { warn($! ?"error #{$!}" : "ok") }', 'at_exit { warn($! ?"error #{$!}" : "ok") }'],
  [
    'html = html.gsub(%r%href="/old/%, %q%href="/new/%)\nputs "updated #{id}"',
    'html = html.gsub(%r%href="/old/%, %q%href="/new/%)\nputs "updated #{id}"',
  ],
  [
    'tags = row.split(simple ? ?, :/,\\s*/).map { |t| "tags/#{t}" }',
    'tags = row.split(simple ? ?, :/,\\s*/).map { |t| "tags/#{t}" }',
  ],
  [
    "assert_equal %q;Don't;, capitalize(%q;don't;)\nassert_equal 'Issue #1', title",
    "assert_equal %q;Don't;, capitalize(%q;don't;)\nassert_equal 'Issue #1', title",
  ],
  [
    'if line =~ /\n  ^(ERROR|WARN)\n  \\s*:\n/x\n  # archive\n  File.write("logs/exceptions/#{id}.txt", line)\nend',
    'if line =~ /\n  ^(ERROR|WARN)\n  \\s*:\n/x\n  \n  File.write("logs/exceptions/#{id}.txt", line)\nend',
  ],
  ['avg = total \\\n  /\n  count\nputs "/export/#{avg}"', 'avg = total \\\n  /\n  count\nputs "/export/#{avg}"'],
  ['a = [%q@x#y@, %w!a#b!] # c', 'a = [%q@x#y@, %w!a#b!] '],
  ['msg = "%s" % x # c', 'msg = "%s" % x '],
  ['format("%s", n % i) # c', 'format("%s", n % i) '],
  ['p = /x/\nputs "logs/export/#{id}" # c', 'p = /x/\nputs "logs/export/#{id}" '],
  [
    'if line =~ /\n  ^#{level}:\\s+\n  .+\n/x\n  # archive\n  File.write("logs/#{id}.txt", line)\nend',
    'if line =~ /\n  ^#{level}:\\s+\n  .+\n/x\n  \n  File.write("logs/#{id}.txt", line)\nend',
  ],
  [
    'case ch\nwhen ?"\n  read_until(?")\nend\nwarn "line=#{n}"',
    'case ch\nwhen ?"\n  read_until(?")\nend\nwarn "line=#{n}"',
  ],
  [
    'tags = row.split(tsv ? /\\t/ :/,/).map { |t| "tags/#{t}" }',
    'tags = row.split(tsv ? /\\t/ :/,/).map { |t| "tags/#{t}" }',
  ],
  [
    'csv = row.gsub /","\\s+/, \'","\'\n# save\nFile.write("out/#{id}.csv", csv)',
    'csv = row.gsub /","\\s+/, \'","\'\n\nFile.write("out/#{id}.csv", csv)',
  ],
  [
    'case ch\nwhen ?\'\n  read_until(?\')\nend\nwarn "line=#{n}"',
    'case ch\nwhen ?\'\n  read_until(?\')\nend\nwarn "line=#{n}"',
  ],
  ['x = /a\\/#b/imx # drop', 'x = /a\\/#b/imx '],
  ['x = /\n#{part} # text\n/x # c', 'x = /\n#{part} # text\n/x '],
  ['{ :id => /\n [0-9]+\n/x }\nputs "/users/#{id}"', '{ :id => /\n [0-9]+\n/x }\nputs "/users/#{id}"'],
  ['def pattern\n  /\n  # text\n  /x\nend # c', 'def pattern\n  /\n  # text\n  /x\nend '],
  ['if /^a\n # note\n/x # c', 'if /^a\n # note\n/x '],
  ['line.scan /\\w+\\(/\nputs "calls/#{n}"', 'line.scan /\\w+\\(/\nputs "calls/#{n}"'],
  ['line.split /[",]/\nputs "count=#{n}"', 'line.split /[",]/\nputs "count=#{n}"'],
  ['a(:/).b("a/b#c") # d', 'a(:/).b("a/b#c") '],
  ['re = strict ? /ok/ :/.*#ok/', 're = strict ? /ok/ :/.*#ok/'],
  ['c == ?# # c', 'c == ?# '],
  ['q = ?" + name + ?"\nputs "name=#{q}"', 'q = ?" + name + ?"\nputs "name=#{q}"'],
  ['v ?# comment\n1 : 0', 'v ?\n1 : 0'],
  ['f(%q#text#) # c', 'f(%q#text#) '],
  ['text.gsub %r%a#b%, "" # c', 'text.gsub %r%a#b%, "" '],
  ['assert_equal %q;a#b;, s # c', 'assert_equal %q;a#b;, s '],
  ['%Q^#@name^ # c', '%Q^#@name^ '],
  ['r = n %i# rem\nputs "#{n}"', 'r = n %i\nputs "#{n}"'],
  ['x=begin\ny=1\nend # c', 'x=begin\ny=1\nend '],
  ['=begin\n  =end\ninner\n=end\nrun', 'run'],
  ['=begin\nnote\n=end\f\nrun', '\f\nrun'],
  ['s = <<END\n"first\n  END\n# keep"\nEND\n', 's = <<END\n"first\n  END\n# keep"\nEND\n'],
  ['p <<-A, <<B\n  A\n  B\n# keep\nB\n# c', 'p <<-A, <<B\n  A\n  B\n# keep\nB\n'],
  ['p <<A, <<~B\n  A\n# keep\nA\n  B\n# c', 'p <<A, <<~B\n  A\n# keep\nA\n  B\n'],
  ["eval <<-'end;'\n  # keep\n  end;\n# c", "eval <<-'end;'\n  # keep\n  end;\n"],
  ['x = a /b + "http://host/#frag".size; puts x # c', 'x = a /b + "http://host/#frag".size; puts x '],
  ['split /a#b/ # c', 'split /a#b/ '],
  ["a.gsub /'/, '_' # c\nputs '#tag'", "a.gsub /'/, '_' \nputs '#tag'"],
  ['a.match? /it\'s/ # c\nb if a =~ /"/ # c', 'a.match? /it\'s/ \nb if a =~ /"/ '],
  ["expect(a).to match /it's/i if b # c", "expect(a).to match /it's/i if b "],
  ["b while /#'/ =~ a # c", "b while /#'/ =~ a "],
  ['x = total! / 2 # c', 'x = total! / 2 '],
  ['x = a /b / c # c', 'x = a /b / c '],
  ['f(width /2, "/thumbs-#{id}.jpg") # c', 'f(width /2, "/thumbs-#{id}.jpg") '],
  ['f(width /2, "/#{id}.jpg") # c', 'f(width /2, "/#{id}.jpg") '],
  ['a.split /[?#]/ rescue [] # c', 'a.split /[?#]/ rescue [] '],
  ['f(width /2, File.join("/#{id}", a)) # c', 'f(width /2, File.join("/#{id}", a)) '],
  ['f(width /2, images["/#{id}.png"]) # c', 'f(width /2, images["/#{id}.png"]) '],
  ['depth /2 if line =~ /^#/ # c', 'depth /2 if line =~ /^#/ '],
  ['depth /2 if line.match(/^#/) # c', 'depth /2 if line.match(/^#/) '],
  ['a.match? /^#/ ? b : 1 # c', 'a.match? /^#/ ? b : 1 '],
  ["a.gsub! /#{b.join('/')}/, '#' # c", "a.gsub! /#{b.join('/')}/, '#' "],
  ['a.split /\\// # c', 'a.split /\\// '],
  ['a.scan /\\//, b # c', 'a.scan /\\//, b '],
  ['x = %q(a (b) # keep) # c', 'x = %q(a (b) # keep) '],
  ['s = "#{m["#"]} # keep" # c', 's = "#{m["#"]} # keep" '],
  ["x = $' # c", "x = $' "],
  ['p <<~A, <<B\n # keep\n A\n# keep\nB\n# c', 'p <<~A, <<B\n # keep\n A\n# keep\nB\n'],
]);
it('falls back at a newline after a long Ruby pattern with no unescaped slash', () => {
  const line = 're = /' + 'a\\/'.repeat(500000);
  assert.equal(strip(line + '\n# drop', { language: 'ruby' }), line + '\n');
});

it('handles many Ruby heredocs on one line and long labels without compiling a pattern', () => {
  const tag = 'A'.repeat(70000);
  const input = '<<' + tag + '\n# keep\n' + tag + '\n';
  assert.equal(strip(input + '# c', { language: 'ruby' }), input);
  const many = '<<A, '.repeat(114000) + '\n# keep';
  assert.equal(strip(many, { language: 'ruby' }), many);
});

examples('sass', [
  ['a{background:url(#{asset("icon(2)//x.png")})}', 'a{background:url(#{asset("icon(2)//x.png")})}'],
  ['url(#{asset("icon(2)//x.png")}) // c', 'url(#{asset("icon(2)//x.png")}) '],
  ['a{b:url("#{if($c, "//host/a", "//host/b")}")} // c', 'a{b:url("#{if($c, "//host/a", "//host/b")}")} '],
]);
examples('css', [
  ['@import url(https://fonts.example.com/a.css); /* c */', '@import url(https://fonts.example.com/a.css); '],
  ['// keep\na{content:""} /* c */', '// keep\na{content:""} '],
]);
it('keeps CSS double slashes as plain text', () => {
  const input = '"x" // keep';
  assert.equal(strip.line(input, { language: 'css' }), input);
});
for (const language of ['less', 'sass']) {
  trailingComment(language, '//');
  examples(language, [
    ['a{b:url(//host/x)} // c', 'a{b:url(//host/x)} '],
    ['a{b:URL(\nhttps://host/*x*/a)} // c', 'a{b:URL(\nhttps://host/*x*/a)} '],
    ['a{b:url("x)//y")} // c', 'a{b:url("x)//y")} '],
  ]);
}

examples('less', [
  ['a{b:url(~"\'@{base}/icon(2).png\'")} // c', 'a{b:url(~"\'@{base}/icon(2).png\'")} '],
  ['@x: `/[/*]/.test("x")`; // c', '@x: `/[/*]/.test("x")`; '],
  [
    '@f: ~`(function() {\n  return "\\`".length; // js\n})()`; // c',
    '@f: ~`(function() {\n  return "\\`".length; // js\n})()`; ',
  ],
]);
examples('css', [['a{b:url(data:,#{)} /* c */', 'a{b:url(data:,#{)} ']]);

trailingComment('sql', '--');
examples('sql', [
  ["/* tools--1.0.sql */ /* Added in '24\n */\nSELECT '--help';", "SELECT '--help';"],
  [
    "SELECT /* id,\n path */* FROM files -- src/*/test (since '24)\nWHERE name LIKE '%--%';",
    "SELECT * FROM files \nWHERE name LIKE '%--%';",
  ],
  [' \t/* tools--1.0.sql */ \t\r\nSELECT 1; -- c', 'SELECT 1; '],
  ['SELECT $$/*$$; -- */', 'SELECT $$/*$$; '],
  ['SELECT $$\n/*$$; -- */', 'SELECT $$\n/*$$; '],
  ["/* SELECT 'old', '/* note */'; */\nSELECT '--help';", "/* SELECT 'old', '/* note */'; */\nSELECT '--help';"],
  ["SELECT ARRAY [NULL, ']', '--'];", "SELECT ARRAY [NULL, ']', '--'];"],
  [
    'COPY t TO PROGRAM \'psql -c "COPY u FROM stdin"\';\n-- done',
    'COPY t TO PROGRAM \'psql -c "COPY u FROM stdin"\';\n',
  ],
  [
    "COMMENT ON TABLE t IS $$the user's table$$;\nSELECT '-- not a comment' AS x; -- c\n",
    "COMMENT ON TABLE t IS $$the user's table$$;\nSELECT '-- not a comment' AS x; \n",
  ],
  ["SELECT '', 'it''s -- text'; -- c", "SELECT '', 'it''s -- text'; "],
  ['SELECT "", "an""--id"; -- c', 'SELECT "", "an""--id"; '],
  ['SELECT $$a /*keep*/ b$$; -- c', 'SELECT $$a /*keep*/ b$$; '],
  ['SELECT [a/*b] FROM t; -- c', 'SELECT [a/*b] FROM t; '],
  ['SELECT/*comment*/1; -- c', 'SELECT 1; '],
  ["SELECT a LIKE b ESCAPE '\\', '--'; -- c", "SELECT a LIKE b ESCAPE '\\', '--'; "],
  ["SELECT a LIKE b ESCAPE\n          N'\\', '--'; -- c", "SELECT a LIKE b ESCAPE\n          N'\\', '--'; "],
  ["SELECT q'[It's -- text]', nq'!a'b!', '--'; -- c", "SELECT q'[It's -- text]', nq'!a'b!', '--'; "],
  ["SELECT a LIKE b escape '\\\\', '--'; -- c", "SELECT a LIKE b escape '\\\\', '--'; "],
  ["SELECT a LIKE b ESCAPE '\\'', '--'; -- c", "SELECT a LIKE b ESCAPE '\\'', '--'; "],
  ['DO $$\nBEGIN -- c\nEND $$;', 'DO $$\nBEGIN \nEND $$;'],
]);
for (const prefix of ['N', 'e', 'B', 'x']) {
  examples('sql', [[prefix + "'-- text' -- c", prefix + "'-- text' "]]);
}
