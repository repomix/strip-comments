import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { expect, it } from 'vitest';
import strip from '../../index.js';
import { fragments, modes } from '../support/release-inputs.mts';

it.each([
  ['c', 'a;\r\n/* x\r\n y */\r\nb; // c\r\n', 'a;\r\n\r\n\r\nb; \r\n'],
  ['css', '/* a\r\n\n */\nx{}', '\r\n\n\nx{}'],
  ['python', '"""a\r\nb"""\r\nx = 1', '\r\n\r\nx = 1'],
  ['html', '<p>\r\n<!-- a\r\n-->\r\n</p>', '<p>\r\n\r\n\r\n</p>'],
  ['ruby', '=begin\r\na\r\n=end\r\nx', '\r\n\r\n\r\nx'],
  ['vue', '<style>\r\n/* a\r\n*/\r\n</style>', '<style>\r\n\r\n\r\n</style>'],
  ['makefile', 'a: # b\\\r\n c\r\n', 'a: \r\n\r\n'],
])('keeps the line breaks of a removed comment as they were in %s', (language, input, expected) => {
  expect(strip(input, { language, preserveNewlines: true })).toBe(expected);
});

it.each([...modes()])('gives the same result for LF and CRLF with preserveNewlines in $name', async (mode) => {
  const options = { ...mode.options, preserveNewlines: true };
  await fc.assert(
    fc.property(fragments(mode), (source) => {
      const input = source.replaceAll('\r', '');
      const crlf = (text: string) => text.replaceAll('\n', '\r\n');
      assert.equal(strip(crlf(input), options), crlf(strip(input, options)));
    }),
  );
});

it.each(['c', 'javascript'])('removes a line of adjacent blocks only when it stands alone in %s', async (language) => {
  const newline = fc.constantFrom('\n', '\r\n', '\r');
  const blocks = fc.array(fc.constantFrom('/**/', '/*a\nb*/', '/*a\r\nb*/'), { minLength: 1 });
  await fc.assert(
    fc.property(newline, newline, blocks, (before, after, comments) => {
      const row = ' \t' + comments.join('') + '\t';
      assert.equal(strip('a;' + before + row + after + 'b;', { language }), 'a;' + before + 'b;');
      assert.equal(strip('a;' + row + after + 'b;', { language }), 'a; \t\t' + after + 'b;');
    }),
  );
});

it.each([
  ['c', 'a;\n  /* b */ \n  c;', 'a;\n  c;'],
  ['c', 'a;\n  /* b\n   */ /* c */\n\n  d;', 'a;\n\n  d;'],
  ['c', 'a;\n  /* b */ c;', 'a;\n   c;'],
  ['c', 'int a; /* c */\nint b;', 'int a; \nint b;'],
  ['c', 'a /* b\n */ c', 'a  c'],
  ['c', '\uFEFF/* a */\r\nb', '\uFEFFb'],
  ['c', '/* a */ // b\nc', ' \nc'],
  ['c', '// a\nb', '\nb'],
  ['c', 'a\r/* b */\rc', 'a\rc'],
  ['c', 'a\n  /* b */', 'a\n'],
  ['css', '.a/**/\n.b{}', '.a\n.b{}'],
  ['sass', 'a\n  color: red\n  /* c */\n  top: 0', 'a\n  color: red\n  top: 0'],
  ['python', 'def f():\n    """doc"""\n    return 1', 'def f():\n    return 1'],
  ['python', 'x = 1\n"""a\n\nb"""\ny = 2', 'x = 1\ny = 2'],
  ['haskell', 'f = do\n  {- a -}\n  b', 'f = do\n  b'],
  ['html', 'a\n\n<!-- b -->\nc<!-- d -->\n', 'a\n\nc\n'],
  ['ruby', 'a\n=begin\nb\n=end\nc', 'a\nc'],
  ['vue', '<style>/* a */\nb{}\n  /* c */</style>\n<!-- d -->\n', '<style>\nb{}\n  </style>\n'],
  ['vue', '<script>\n/* a */\nb</script><!-- c -->\n<p/>', '<script>\nb</script>\n<p/>'],
  ['javascript', 'a()\n  /* b */\n  c()', 'a()\n  c()'],
  ['javascript', 'a /* b\n */ c', 'a \n c'],
  ['javascript', 'a /* b */ /* c\n */ d', 'a  \n d'],
  ['javascript', ';/**/\n/**/-->', ';\n-->'],
  ['javascript', 'a /* b\n */ ', 'a  '],
])('lays out %s: %j', (language, input, expected) => {
  expect(strip(input, { language })).toBe(expected);
});

it.each([{ keepProtected: true }, { line: false }])('treats a kept comment as code with %o', (flags) => {
  const kept = flags.keepProtected ? '/*! a */' : '// a';
  const input = `/* b */ ${kept}\n/* c */\nd`;
  expect(strip.block(input, { ...flags, language: 'c' })).toBe(` ${kept}\nd`);
});

it('removes the line of only the first comment', () => {
  expect(strip.first('  /* a */\nb', { language: 'c' })).toBe('b');
  expect(strip.first('/* a */ /* b */\nc', { language: 'c' })).toBe(' /* b */\nc');
  expect(strip.first('/* a */ /* b */\nc')).toBe(' /* b */\nc');
});

// The line break after the backslash alone would continue the line with the code.
it.each([
  ['#define X \\\r\n/**/\r\nint x;', '#define X \\\r\n\r\nint x;'],
  ['#define X \\\n/**/ \nint x;', '#define X \\\n \nint x;'],
  ['#define X \\ \n  /* a */\nint x;', '#define X \\ \n  \nint x;'],
])('keeps the line after a backslash in %j', (input, output) => {
  for (const preserveNewlines of [false, true]) {
    const options = { language: 'c', preserveNewlines };
    expect(strip(input, options)).toBe(output);
    expect(strip.block(input, options)).toBe(output);
    expect(strip.first(input, options)).toBe(output);
    expect(strip.line(input, options)).toBe(input);
    expect(strip.block(`//\\\n${input}`, options)).toBe(`//\\\n${output}`);
  }
  expect(strip.block('//\\\r\n/**/\r\nint x;', { language: 'c' })).toBe('//\\\r\n\r\nint x;');
});
