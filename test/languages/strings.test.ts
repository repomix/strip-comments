import assert from 'node:assert/strict';
import { it } from 'vitest';
import strip from '../../index.js';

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

function textNode(language: string, marker: string) {
  it(`${language} merges literal text without a quote match`, () => {
    const { nodes } = strip.parse('"x" ' + marker + ' c', { language, line: true, block: true });
    assert.deepEqual(
      nodes.map((n) => [n.type, n.value, n.match?.[0]]),
      [
        ['text', '"x" ', undefined],
        ['line', marker + ' c', marker + ' c'],
      ],
    );
  });
}
for (const language of ['c', 'cpp', 'java', 'go']) textNode(language, '//');

textNode('python', '#');
it('ignores brackets and quotes in retained Python comments', () => {
  const input = '# ( """\n"""doc"""\nrun( # )\n    """keep"""\n)';
  assert.equal(strip.block(input, { language: 'python' }), input.replace('"""doc"""', ''));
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
  ['def f(a, b=(1, 2)):\n    """doc"""\n    pass', 'def f(a, b=(1, 2)):\n    \n    pass'],
  ['class A(B[C]):\n    """doc"""; pass', 'class A(B[C]):\n    ; pass'],
  ['x = "(" + f"{d["["]} (" # {\n"""doc"""', 'x = "(" + f"{d["["]} (" \n'],
  [')\n"""doc"""', ')\n'],
  ['x = (\n"""keep"""', 'x = (\n"""keep"""'],
  ['# Author <user@example.org>\n\n"""doc"""\nx = 1 # c', '\n\n\nx = 1 '],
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
  textNode(language, '//');
  examples(language, [['/* a /* b */ c */x', 'x']]);
}
examples('rust', [
  ["fn f<'a>(x: &'a str) {} // c", "fn f<'a>(x: &'a str) {} "],
  [`let c = '"'; let s = r#"a " // keep"#; // c`, `let c = '"'; let s = r#"a " // keep"#; `],
]);
examples('kotlin', [
  ['"""say "hi"""" // c', '"""say "hi"""" '],
  ['"""say "hi"""" + "https://host" // c', '"""say "hi"""" + "https://host" '],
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

for (const language of ['swift', 'csharp']) textNode(language, '//');
examples('swift', [
  ['let r = #/\n" // keep\n/# // c', 'let r = #/\n" // keep\n/# '],
  ['/"/.firstMatch(in: "https://host") // c', '/"/.firstMatch(in: "https://host") '],
  ['let q = n / d // c', 'let q = n / d '],
  ['let q = a/b // c', 'let q = a/b '],
  ['return // c', 'return '],
  ['let x = /* c */ 1', 'let x =  1'],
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

textNode('php', '//');
examples('php', [
  ['<<<本文\n// keep\n本文; // c', '<<<本文\n// keep\n本文; '],
  ['<<<DOC\nDOCé\n// keep\nDOC; // c', '<<<DOC\nDOCé\n// keep\nDOC; '],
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

textNode('ruby', '#');
examples('ruby', [
  ["'url#id'.split(?#).last # c", "'url#id'.split(?#).last "],
  ['x = ?# # c', 'x = ?# '],
  ['cond ? # comment\n1 : 2', 'cond ? \n1 : 2'],
  ['ready?# comment', 'ready?'],
  [String.raw`x = \?# comment`, String.raw`x = \?`],
  ['"#{split(?#)}" # c', '"#{split(?#)}" '],
  ['(cond)?# comment\n1 : 2', '(cond)?\n1 : 2'],
  ['# c\n__END__\n# data\n=begin\n=end\n', '\n__END__\n# data\n=begin\n=end\n'],
  ['__END__\r\n# data\r\n', '__END__\r\n# data\r\n'],
  ['# c\n__END__', '\n__END__'],
  [' __END__\n# c', ' __END__\n'],
  ['__END__ \n# c', '__END__ \n'],
  ['__END__more\n# c', '__END__more\n'],
  ['"a\n__END__\n# keep" # c', '"a\n__END__\n# keep" '],
  ['puts <<A\n__END__\n# keep\nA\n# c', 'puts <<A\n__END__\n# keep\nA\n'],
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
it.each(['r', 'w', 'W', 'i', 'I', 'q', 'Q', 'x', 's', ''])('keeps Ruby %s literals delimited by hashes', (kind) => {
  const code = `a = %${kind}#a b#`;
  assert.equal(strip(code + ' # drop', { language: 'ruby' }), code + ' ');
});

examples('ruby', [
  [String.raw`x.match?(%r#\Ahttps?://#) # c`, String.raw`x.match?(%r#\Ahttps?://#) `],
  [String.raw`puts %q#a\#b# # c`, String.raw`puts %q#a\#b# `],
  ['x = 5 %r # c', 'x = 5 %r '],
  ['x = 5 %r# c', 'x = 5 %r'],
  ['x = 5 %# c\n 2', 'x = 5 %\n 2'],
  ['x = n%r# c', 'x = n%r'],
]);

examples('ruby', [
  ["puts <<'html'\n<h1>Issue #42</h1>\nhtml\n# c", "puts <<'html'\n<h1>Issue #42</h1>\nhtml\n"],
  ['puts <<"html"\r\n# keep\r\nhtml\r\n# c', 'puts <<"html"\r\n# keep\r\nhtml\r\n'],
  ["p <<A, <<'sql'\n# keep\nA\n# keep\nsql", "p <<A, <<'sql'\n# keep\nA\n# keep\nsql"],
  ["list <<'x' # kept\n# kept", "list <<'x' # kept\n# kept"],
  ['a <<"b" # kept', 'a <<"b" # kept'],
  ["puts <<'x'\n x\nx \n# keep\nx\n# c", "puts <<'x'\n x\nx \n# keep\nx\n"],
  ["puts <<~'html'\n # keep\n html\n# c", "puts <<~'html'\n # keep\n html\n"],
  ['puts <<-sql\n # keep\n sql\n# c', 'puts <<-sql\n # keep\n sql\n'],
  ['puts <<""\n# keep\n\n# c', 'puts <<""\n# keep\n\n'],
  ['puts <<\'a"b\'\n# keep\na"b\n# c', 'puts <<\'a"b\'\n# keep\na"b\n'],
  ['x <<name # c', 'x <<name '],
]);

it('keeps repeated unterminated Ruby heredocs in one pass', () => {
  const input = "list <<'x' # keep\n".repeat(30000);
  assert.equal(strip(input, { language: 'ruby' }), input);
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
  const { nodes } = strip.parse('"x" // keep', { language: 'css', line: true });
  assert.deepEqual(
    nodes.map((n) => [n.type, n.value, n.match]),
    [['text', '"x" // keep', undefined]],
  );
});
for (const language of ['less', 'sass']) {
  textNode(language, '//');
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

textNode('sql', '--');
examples('sql', [
  ['SELECT 1 /* -- note */ + 2; -- c', 'SELECT 1 /* -- note */ + 2; '],
  ['/* ------ users ------ */\n-- c', '/* ------ users ------ */\n'],
  ['/*\n-- note\n*/ -- c', '/*\n-- note\n*/ '],
  ['/* -- open\n-- keep', '/* -- open\n-- keep'],
  ["SELECT r'''['\"]--arg'''; -- c", "SELECT r'''['\"]--arg'''; "],
  ['COPY t FROM stdin;\na--b\n\\.\n-- c', 'COPY t FROM stdin;\na--b\n\\.\n'],
  [
    'CoPy t (x)\nFrOm StDiN WITH CSV;\r\n-- row\r\n\\.\r\n-- c',
    'CoPy t (x)\nFrOm StDiN WITH CSV;\r\n-- row\r\n\\.\r\n',
  ],
  ['COPY t FROM stdin;\n\\.x\na--b', 'COPY t FROM stdin;\n\\.x\na--b'],
  ["COPY t FROM stdin WITH (DELIMITER ';');\na--b\n\\.\n-- c", "COPY t FROM stdin WITH (DELIMITER ';');\na--b\n\\.\n"],
  ['COPY t TO stdout; -- c', 'COPY t TO stdout; '],
  ['SELECT * FROM stdin; -- c', 'SELECT * FROM stdin; '],
  ['SELECT [a--b], [a]]--b]; -- c', 'SELECT [a--b], [a]]--b]; '],
  ['SELECT ARRAY[1, -- one\n 2]; -- c', 'SELECT ARRAY[1, \n 2]; '],
  [
    "COMMENT ON TABLE t IS $$the user's table$$;\nSELECT '-- not a comment' AS x; -- c\n",
    "COMMENT ON TABLE t IS $$the user's table$$;\nSELECT '-- not a comment' AS x; \n",
  ],
  ["SELECT '', 'it''s -- text'; -- c", "SELECT '', 'it''s -- text'; "],
  ['SELECT "", "an""--id"; -- c', 'SELECT "", "an""--id"; '],
  ['SELECT $$a /*keep*/ b$$; -- c', 'SELECT $$a /*keep*/ b$$; '],
  ['SELECT [a/*b] FROM t; -- c', 'SELECT [a/*b] FROM t; '],
  ['SELECT/*comment*/1; -- c', 'SELECT/*comment*/1; '],
  ["SELECT a LIKE b ESCAPE '\\', '--'; -- c", "SELECT a LIKE b ESCAPE '\\', '--'; "],
  ["SELECT a LIKE b ESCAPE\n          N'\\', '--'; -- c", "SELECT a LIKE b ESCAPE\n          N'\\', '--'; "],
  ["SELECT q'[It's -- text]', nq'!a'b!', '--'; -- c", "SELECT q'[It's -- text]', nq'!a'b!', '--'; "],
  ["SELECT a LIKE b escape '\\\\', '--'; -- c", "SELECT a LIKE b escape '\\\\', '--'; "],
  ["SELECT a LIKE b ESCAPE '\\'', '--'; -- c", "SELECT a LIKE b ESCAPE '\\'', '--'; "],
  ['DO $$\nBEGIN -- c\nEND $$;', 'DO $$\nBEGIN \nEND $$;'],
]);
for (const prefix of ['N', 'e', 'B', 'x', 'r']) {
  examples('sql', [[prefix + "'-- text' -- c", prefix + "'-- text' "]]);
}

it.each(['=', '(', ',', ':', '[', 'return', 'try', 'in'])('keeps Swift regex after %s', (prefix) => {
  const code = prefix + ' /"/.firstMatch(in: "https://host") ';
  assert.equal(strip(code + '// drop', { language: 'swift', preserveNewlines: true }), code);
});

examples('haskell', [['x = """\n  " -- keep\n  {- keep -}\n  """ -- c', 'x = """\n  " -- keep\n  {- keep -}\n  """ ']]);

examples('ruby', [
  ['X = /\n#{A} (\\d+) # note\n/x # c', 'X = /\n#{A} (\\d+) # note\n/x '],
  ['return / # keep\n/x # c', 'return / # keep\n/x '],
  ['def pattern\n  /\n#{x}\n/x\nend # c', 'def pattern\n  /\n#{x}\n/x\nend '],
  ['{name: /\n# note\n/x} # c', '{name: /\n# note\n/x} '],
  ['x(:/).y("a/b") # c', 'x(:/).y("a/b") '],
  ['f(:/)\n"#{x}/" # c', 'f(:/)\n"#{x}/" '],
  ['chomp(?/)\n"#{x}/" # c', 'chomp(?/)\n"#{x}/" '],
  ['X =\n /\n#{A} # note\n/x # c', 'X =\n /\n#{A} # note\n/x '],
  ['ok && /\n# keep\n/x # c', 'ok && /\n# keep\n/x '],
  ['n / 2 # c', 'n / 2 '],
  ['f() / 2 # c', 'f() / 2 '],
  ['a[0] / 2 # c', 'a[0] / 2 '],
]);

examples('ruby', [
  ['x = %r%a#b% # c', 'x = %r%a#b% '],
  ['s.sub %r@#{x}#@ # c', 's.sub %r@#{x}#@ '],
  ['%Q^#@foo^ # c', '%Q^#@foo^ '],
  ["%q'#' # c", "%q'#' "],
  ['x = %q\\a#b\\ # c', 'x = %q\\a#b\\ '],
  ['s.gsub %r%a#b%, "" # c', 's.gsub %r%a#b%, "" '],
  ['assert_equal %q;a#b;, s # c', 'assert_equal %q;a#b;, s '],
  ['foo(n %i, m) # c', 'foo(n %i, m) '],
  ['foo(n %i) # c', 'foo(n %i) '],
  ['a[n %w] # c', 'a[n %w] '],
  ['n %x.size # c "\nx = "#{y}"', 'n %x.size \nx = "#{y}"'],
  ['x = %q,a#b, # c', 'x = %q,a#b, '],
  ['5 %r+1 # c', '5 %r+1 '],
]);

examples('ruby', [
  ['@x ||=begin\n  1 # c\nend', '@x ||=begin\n  1 \nend'],
  ['x=begin_date # c', 'x=begin_date '],
  [' =begin\n# c\n=end', ' =begin\n\n=end'],
  ['=begin_date # c', '=begin_date '],
  ['=begin note\n =end\n=endless\n=end\nx', '\nx'],
]);

examples('ruby', [
  ['s = <<eos\n# keep\neos\n# c', 's = <<eos\n# keep\neos\n'],
  ['foo(<<eos)\n# keep\neos\n# c', 'foo(<<eos)\n# keep\neos\n'],
  ['[<<a, <<b]\n# a\na\n# b\nb\n# c', '[<<a, <<b]\n# a\na\n# b\nb\n'],
  ['class << self # c', 'class << self '],
  ['list <<item # c', 'list <<item '],
]);

examples('ruby', [
  ['x = ?" # c', 'x = ?" '],
  ["x = ?' # c", "x = ?' "],
  ['x = ?` # c', 'x = ?` '],
  ['a ?"b" : "c"\nx = "#{y}" # c', 'a ?"b" : "c"\nx = "#{y}" '],
  ["a ?'b' : 'c'\nx = '#y' # c", "a ?'b' : 'c'\nx = '#y' "],
  ['a[0] ?`b` : `c`\nx = `#y` # c', 'a[0] ?`b` : `c`\nx = `#y` '],
  ['puts ?" # c', 'puts ?" '],
  ['return ?" # c', 'return ?" '],
  ['ok?"# keep" # c', 'ok?"# keep" '],
]);

examples('ruby', [
  ['x = <<本文\n# keep\n本文\n# c', 'x = <<本文\n# keep\n本文\n'],
  ['puts <<~DOCé\n # keep\n DOCé\n# c', 'puts <<~DOCé\n # keep\n DOCé\n'],
]);

for (const language of ['sass', 'less']) {
  examples(language, [
    ['--cdn:https://cdn.test; // c', '--cdn:https://cdn.test; '],
    ['a: b; // c', 'a: b; '],
    ['a: // c', 'a: '],
  ]);
}

it('retains the rest of indented Sass after an unclosed comment', () => {
  const code = '/* note\n  text\na\n  color: red';
  assert.equal(strip('/* drop */' + code, { language: 'sass', preserveNewlines: true }), code);
  assert.equal(strip(code, { language: 'sass', safe: true }), code);
  assert.equal(strip('/* '.repeat(50000), { language: 'sass' }), '/* '.repeat(50000));
});

examples('ruby', [
  ['x = ?/ # drop', 'x = ?/ '],
  ['re = @strict ?/^#/ : /#/', 're = @strict ?/^#/ : /#/'],
  ['ops = [:+, :-, :*, :/]\nputs "4/2=#{4/2}"', 'ops = [:+, :-, :*, :/]\nputs "4/2=#{4/2}"'],
  ['half = @split / 2\nputs "id/#{half}"', 'half = @split / 2\nputs "id/#{half}"'],
  ['{tag:/ #tag/}', '{tag:/ #tag/}'],
]);

examples('ruby', [
  ['Base64.encode64 %Q(user-#{id})', 'Base64.encode64 %Q(user-#{id})'],
  ['encode64 %Q@user-#{id}@', 'encode64 %Q@user-#{id}@'],
]);

examples('sql', [
  ["SELECT ARRAY['[a-z]', '--help'];", "SELECT ARRAY['[a-z]', '--help'];"],
  ["['a]', '--b']", "['a]', '--b']"],
]);

it('handles long SQL brackets without overflowing the stack', () => {
  const identifier = '[a' + ']'.repeat(10000001);
  assert.equal(strip(identifier + '-- end', { language: 'sql' }), identifier);
  const code = "SELECT ARRAY['" + 'x'.repeat(10000000) + "'];";
  assert.equal(strip(code + '-- end', { language: 'sql' }), code);
});

examples('sql', [
  ["SELECT 'COPY t FROM stdin';-- c", "SELECT 'COPY t FROM stdin';"],
  ['SELECT 1; COPY t FROM stdin;\na--b\n\\.', 'SELECT 1; COPY t FROM stdin;\na--b\n\\.'],
]);

examples('swift', [
  ['print([2, 3].reduce(12, /), "src/lib/*.swift")', 'print([2, 3].reduce(12, /), "src/lib/*.swift")'],
  ['let rates = zip([6, 8], [2, 4]).map(/) // ratios', 'let rates = zip([6, 8], [2, 4]).map(/) '],
  ['f(/, x) // c', 'f(/, x) '],
]);

for (const language of ['sass', 'less']) {
  examples(language, [['.a{background:// icons/*.svg\n none; /* fallback */}', '.a{background:\n none; }']]);
}

it('recognizes COPY across whitespace after many ordinary SQL statements', () => {
  const prefix = "SELECT 'x';".repeat(10000);
  const input = prefix + 'CoPy t FrOm\n\tStDiN;\n-- row\n\\.\n';
  for (const first of [false, true]) {
    assert.equal(strip(input + '-- drop', { language: 'sql', first, preserveNewlines: true }), input);
  }
});

it('bounds COPY probes on long SQL statements and unterminated data', () => {
  const input = 'copy\n'.repeat(20000) + 'FROM stdin;\n-- keep';
  assert.equal(strip(input, { language: 'sql' }), input);
});

examples('ruby', [
  ['x = @if ?/a#b/ : nil', 'x = @if ?/a#b/ : nil'],
  ['x = @return ?/a#b/ : nil', 'x = @return ?/a#b/ : nil'],
  ['x = @if ?"a#b" : nil', 'x = @if ?"a#b" : nil'],
  ['x = $if ?"a#b" : nil', 'x = $if ?"a#b" : nil'],
  ["x = @@if ?'a#b' : nil", "x = @@if ?'a#b' : nil"],
  ['x = obj.if ?`a#b` : nil', 'x = obj.if ?`a#b` : nil'],
  ['x = :if ?/a#b/ : nil', 'x = :if ?/a#b/ : nil'],
  ['x = if ?/ == c # drop', 'x = if ?/ == c '],
  ['half = obj.split / 2\nputs "id/#{half}"', 'half = obj.split / 2\nputs "id/#{half}"'],
  ['f(@when %i, other) # c', 'f(@when %i, other) '],
  ['{if: /a#b/} # c', '{if: /a#b/} '],
]);

examples('swift', [
  ['f(obj.return/2, "src/lib/*.swift")', 'f(obj.return/2, "src/lib/*.swift")'],
  ['f($in/2, "src/lib/*.swift")', 'f($in/2, "src/lib/*.swift")'],
  ['f(label: /a#b/) // c', 'f(label: /a#b/) '],
]);

it('keeps SQL quotes around nested block comments paired', () => {
  for (const input of ["/*'/**/'*/SELECT '--'", "/* SELECT '/* x */' */\nSELECT '--';"]) {
    assert.equal(strip(input + ' -- remove', { language: 'sql' }), input + ' ');
  }
  const input = '/* '.repeat(100000) + '-- keep';
  assert.equal(strip(input, { language: 'sql' }), input);
});

for (const language of ['sass', 'less']) {
  examples(language, [
    ['a{x://a/*\n1/**/}', 'a{x:\n1}'],
    ['a{x://a/*\n1}', 'a{x:\n1}'],
    ['.x{width://a/*b\n 1em; /* end */}', '.x{width:\n 1em; }'],
    ['--cdn: custom://host; // c', '--cdn: custom://host; '],
    ['a{b:url(//host/*.svg)} // c', 'a{b:url(//host/*.svg)} '],
  ]);
}

examples('ruby', [
  ['@if ?"#":0', '@if ?"#":0'],
  ['@if ?/#/:0', '@if ?/#/:0'],
  ['a.if/1\n"/#"', 'a.if/1\n"/#"'],
  ['obj.return/1\n"/#"', 'obj.return/1\n"/#"'],
  ['obj.split/1\n"/#"', 'obj.split/1\n"/#"'],
  ['split/1\n"/#"', 'split/1\n"/#"'],
  ['split / 1\n"/#"', 'split / 1\n"/#"'],
  ['a.split /x#y/', 'a.split /x#y/'],
]);

examples('haskell', [['x=f"""" """" "--"', 'x=f"""" """" "--"']]);

examples('ruby', [
  ['split /a # b\n c/x # drop', 'split /a # b\n c/x '],
  ['split /a # b', 'split /a # b'],
]);

examples('ruby', [['split /3\n"a/b#{x}" # drop', 'split /3\n"a/b#{x}" ']]);

examples('sql', [
  ["/*'/**/'*/DO '--'", "/*'/**/'*/DO '--'"],
  ['/* -- /**/ SELECT 1; -- drop', '/* -- /**/ SELECT 1; '],
]);
