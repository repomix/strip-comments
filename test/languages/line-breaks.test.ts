import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { expect, it } from 'vitest';
import strip from '../../index.js';
import { scannerLanguages } from '../compat/results.mts';
import { comments } from '../support/comments.mts';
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

// Work out the layout from the comment ranges with one regular expression over
// the whole input, unlike the package, which walks the comments.
function layout(input: string, options: strip.StripOptions, keepsBreak: boolean) {
  const [plain, broken, line] = ['\uE000', '\uE001', '\uE002'];
  let marked = '';
  let last = 0;
  for (const { type, start, end } of comments(input, { ...options, line: true, block: true })) {
    const mark = /[\r\n\u2028\u2029]/.test(input.slice(start, end)) ? broken : plain;
    marked += input.slice(last, start) + (type === 'block' ? mark : line);
    last = end;
  }
  marked += input.slice(last);
  const run = `[${plain}${broken}](?:[ \\t]*[${plain}${broken}])*`;
  return marked
    .replace(new RegExp(`(?<=^\\uFEFF?|[\\r\\n])[ \\t]*${run}[ \\t]*(?:\\r\\n?|\\n|$)`, 'g'), '')
    .replace(new RegExp(`(?<=(^\\uFEFF?|[\\r\\n])[ \\t]*|)${run}`, 'g'), (blocks, lineStart, at, text) => {
      const lineEnd = /^[ \t]*(?:$|[\r\n\u2028\u2029])/.test(text.slice(at + blocks.length));
      return keepsBreak && blocks.includes(broken) && lineStart === undefined && !lineEnd ? '\n' : '';
    })
    .replaceAll(line, '');
}
// The spaces that keep words apart have their own tests.
const lines = (text: string) => text.split(/\r\n|[\r\n\u2028\u2029]/).map((line) => line.replace(/[ \t]/g, ''));

it.each([...modes()])('removes the lines of blocks that stand alone in $name', async ({ name, ...mode }) => {
  const keepsBreak = scannerLanguages.includes(name);
  if (name.startsWith('js-scanner')) return;
  const [open, close] = mode.rules.comments.at(-1) as [string, string];
  const piece = fc.constantFrom(open + 'a' + close, `${open}a\nb${close}`, 'x', ' ', '\t', '\n', '\r\n', '"y"', ';');
  const layouts = fc.array(piece, { maxLength: 24 }).map((pieces) => pieces.join(''));
  await fc.assert(
    fc.property(fc.oneof(fragments({ name, ...mode }), layouts), (input) => {
      fc.pre(!/[\uE000-\uE002]/.test(input));
      const { options } = mode;
      assert.deepEqual(lines(strip(input, options)), lines(layout(input, options, keepsBreak)));
    }),
    { numRuns: 500 },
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
