import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { comments } from '../support/comments.mts';

const sql = { language: 'sql' };

it.each([
  ['DO $$set s {/*x*/}$$ /* note */ LANGUAGE pltcl;', 'DO $$set s {/*x*/}$$  LANGUAGE pltcl;'],
  ['SELECT/**/a', 'SELECT a'],
  ['SELECT 1-/**/-1', 'SELECT 1- -1'],
  ['SELECT 1-/**//**/-1', 'SELECT 1- -1'],
  ['SELECT a//**/*b', 'SELECT a/ *b'],
  ['SELECT a/**/\u3000x', 'SELECT a \u3000x'],
  ['SELECT 雪/**/a', 'SELECT 雪 a'],
  ["SELECT 'a'/**/'b'", "SELECT 'a' 'b'"],
  ['SELECT /* -- still inside */ 1 -- /*\n/* x */ SELECT 2', 'SELECT  1 \n SELECT 2'],
  ['SELECT /* x */1; /* unclosed\nSELECT 2', 'SELECT 1; /* unclosed\nSELECT 2'],
  ['SELECT --+ FULL(t)\n/* x */1', 'SELECT \n1'],
  ['# note\nSELECT /* x */1', '# note\nSELECT 1'],
  ['DO $$ BEGIN /* x */ SELECT 1; -- y\n END $$;', 'DO $$ BEGIN  SELECT 1; \n END $$;'],
  [
    'CREATE FUNCTION f() RETURNS int AS $f$ SELECT/* x */1 $f$ LANGUAGE sql;',
    'CREATE FUNCTION f() RETURNS int AS $f$ SELECT 1 $f$ LANGUAGE sql;',
  ],
  ["DO $$ BEGIN SELECT '/*x*/'; END $$; /* x */", "DO $$ BEGIN SELECT '/*x*/'; END $$; "],
  ['DO $$ BEGIN -- x $$; /* x */', 'DO $$ BEGIN $$; '],
])('removes SQL comments in %j', (input, expected) => {
  assert.equal(strip(input, sql), expected);
});

it.each([
  '/* outer /* inner */ SELECT 1; */\nSELECT 2;',
  '/* outer /* inner */ SELECT 1; -- not necessarily a comment',
  '/* unclosed\n-- note\nSELECT 1;',
  "SELECT 'foo\\', '/* value */';",
  "SELECT 'foo\\' /* value */';",
  "SELECT a[1 /*]'*/], '/* value */';",
  "SELECT δ$$, '$$/* value */';",
  "SELECT δe'foo\\', '/* value */';",
  "SELECT @x/* it's */, '/* value */';",
  "SELECT 1 #TODO don't\n, '/* value */'",
  "SELECT a # 1, 'foo\n/* value */' FROM t;",
  "SELECT\nhost = 'foo\n/* value */';",
  "SELECT /* ' */ 2--1, 3; -- end",
  'SELECT [a--b] /**/',
  "\\set x /*data*/\nSELECT :'x';",
  "SELECT x LIKE 'a' ESCAPE '\\' /* ambiguous */",
  'COPY t FROM STDIN;\n/* value */\n\\.',
  '\\copy t from stdin\n/* value */\n\\.',
  'CREATE FUNCTION f() RETURNS int AS $$ /* keep */ $$ LANGUAGE plperl;',
  'SPOOL /tmp/dir/*\nSELECT 1; /* note */',
  'HOST ls /tmp/dir/*\nSELECT 1; /* note */',
  'SELECT @x/[tax /*USD*/]',
  'SELECT @x/$$ /*data*/$$;',
  "SELECT stdin, 'text\n\\.\n/*x*/'",
  "SELECT\nhost /*\n it's */ = '/*x*/';",
  "PUT file://dir/* @stage;\nSELECT '*/';",
  'GET @stage/dir/* file:///local;\nSELECT 1; /* note */',
  'SELECT r"""a" /* value */ b""";',
])('leaves doubtful SQL intact in %j', (input) => {
  for (const fn of [strip, strip.first, strip.line, strip.block]) assert.equal(fn(input, sql), input);
});

it.each([
  "SELECT 's3://b/*', 'a''/* value */', N'/* value */', E'\\'/* value */'",
  "SELECT q'[it's /* value */]', nq'!a'b/* value */!'",
  'SELECT "a""/* value */", `a``/* value */`',
  'SELECT $$/* value */$$, $tag$/* value */$tag$',
  '{{ "}} /* value */" }} {% set x = "%} /* value */" %} {# /* value */ #}',
  '\\copy t from /tmp/dir/*',
  '!ls /tmp/dir/*',
])('resumes after SQL data in %j', (text) => {
  assert.equal(strip(text + '\nSELECT /* x */1;', sql), text + '\nSELECT 1;');
});

it('keeps executable SQL and hints out of the range list for every method', () => {
  const code = '/*!40101 SET @x=1 */ /*M! SELECT 2 -- keep\n */ /*+ FULL(t) */';
  const input = code + ' /* remove -- too */ -- remove';
  assert.deepEqual(comments(code, sql), []);
  for (const flags of [{}, { keepProtected: true }, { safe: true }, { keepProtected: false, safe: false }]) {
    const options = { ...sql, ...flags };
    assert.equal(strip(input, options), code + '  ');
    assert.equal(strip.line(input, options), code + ' /* remove -- too */ ');
    assert.equal(strip.block(input, options), code + '  -- remove');
    assert.equal(strip.first(input, options), code + '  -- remove');
  }
});

it('keeps SQL row boundaries and separates tokens in either newline mode', () => {
  const input = '/* a */\r\n1-/* b\r\nc */-1';
  assert.equal(strip(input, sql), '1- -1');
  assert.equal(strip(input, { ...sql, preserveNewlines: true }), '\r\n1-\r\n-1');
  assert.equal(strip('COPY t FROM /* c */ STDIN;\n/*data*/\n\\.', sql), 'COPY t FROM  STDIN;\n/*data*/\n\\.');
});

it('only removes SQL ranges and never exposes a new comment on damaged inputs', async () => {
  const pieces = fc.constantFrom(
    '--',
    '/*',
    '*/',
    '/**/',
    '/* x\ny */',
    '/*!',
    '/*+',
    '-',
    '/',
    '*',
    "'",
    '"',
    '`',
    "''",
    '\\',
    'q',
    'E',
    'N',
    '[',
    ']',
    '$$',
    '$a$',
    'DO ',
    'AS ',
    '{{',
    '}}',
    '{#',
    '#}',
    '# ',
    '!',
    '@a/',
    'x',
    ' ',
    '\n',
    '\r',
    '\t',
  );
  await fc.assert(
    fc.property(fc.array(pieces, { maxLength: 60 }), fc.nat(), (parts, n) => {
      const text = parts.join('');
      const input = text.slice(0, n % (text.length + 1)) + '/*x*/' + text.slice((n + 1) % (text.length + 1));
      const ranges = comments(input, sql);
      let expected = '';
      let last = 0;
      for (const { start, end, type } of ranges) {
        assert.ok(last <= start && start < end && end <= input.length);
        const raw = input.slice(start, end);
        assert.ok(type === 'line' ? raw.startsWith('--') : raw.startsWith('/*') && raw.endsWith('*/'));
        expected += input.slice(last, start);
        last = end;
      }
      expected += input.slice(last);
      // Compact layout can also consume indentation and a standalone newline.
      const code = (s: string) => s.replace(/[ \t\r\n]/g, '');
      for (const preserveNewlines of [false, true]) {
        const opts = { ...sql, preserveNewlines };
        const output = strip(input, opts);
        assert.equal(code(output), code(expected));
        assert.deepEqual(comments(output, sql), []);
      }
    }),
    { numRuns: 2000 },
  );
});
