import assert from 'node:assert/strict';
import { randomInt } from 'node:crypto';
import type { Corpus, Source } from './corpus.mts';

// A slash read as a regex can hide the comment marker in the probe.
const probe = ' / 2; "a/b//c"; // end\n}';
function* boundaries() {
  yield 'let x<T>?';
  yield 'name<T>= require("x")';
  yield 'const name<T>= require("x")';
  yield '/ \\\n?';
  yield 'const theme/[//]/mes';
  yield 'for () <T>';
  yield 'let // c\nx <p>';
  // Filter budgets, escapes, and overlapping slash probes.
  yield '0'.repeat(64) + '://host\n';
  yield ' 1://host\n';
  yield 'return /a/; '.repeat(64) + '/*a*//*b*/';
  yield 'x++ / '.repeat(64) + 'x ' + '/**/'.repeat(64);
  yield 'x++ / \\a /**/';
  yield 'await\n{} /re/; await /=x/ 2';
  yield 'for (await of xs) {}';
  yield '/a\\\r\nb/';
  yield '\\u{61}/**/b; \\u{';
  yield 'x <!-- /*\n';

  // Literal and group lookahead in type arguments and return types.
  yield 'class A extends B<`a${"\n';
  yield 'A<x => y>';
  yield 'async (x): ({y}: T) => U => x';
  yield 'class A extends B<"' + 'x'.repeat(2050) + '"> {}';
  yield 'class A extends B<"a\\\r\nb"> {}';
  yield 'async (x): (y: T) => U => x';
  yield 'A<.5e+2>; A<1e-2>; A<value1e+5>';
  yield 'A< <T>() => T>; A< <T>() >';
  yield '<T extends U>(x): T => x';
  yield '<T extends U>(x): [';

  // JSX trivia and separators inserted when stripping adjacent tokens.
  yield 'x </**/!/*!*/--';
  yield '< // c\n>';
  yield "<A x='";
  yield '<A extends="x" data-/**/id / /* c */ // d\n>';
  yield '<Box<"a\\""> value="';
  for (const pair of ['<! --', '< !/**/--', '< !!', '12 .x', '? .x', '. 2', '++ +', '- -']) {
    yield 'x = a ' + pair.replace(' ', '/**/');
  }

  // State left behind at a closing delimiter or a failed regex scan.
  for (const end of ['', ';']) {
    yield `{type T = X${end}} {x`;
    yield `(let x: T${end}) (x`;
  }
  yield 'x => [y, await';
  yield 'let x = ], await';
  yield 'interface I {} {<p>// abc</p>';
  yield '/[ /a// comment\n';

  // Exercise each cap just below, at, and just above its limit.
  for (const offset of [-1, 0, 1]) {
    const args = 16 + offset;
    yield 'A<'.repeat(args) + 'X' + '>'.repeat(args - 1);
    const bodies = 32 + offset;
    yield 'x = ' + 'function(x = '.repeat(bodies) + '0' + ') {}'.repeat(bodies);
    // The colon and opening brace also count toward the lookahead limit.
    yield 'x = function(): ' + 'T '.repeat(254 + offset) + '{}';
  }
}

const tokens = [
  ...'{}()[]{}()<>?:;,.=+-!*/|&',
  'x',
  '1',
  'type T =',
  'let x:',
  'const y',
  '=>',
  'as',
  'class A',
  'function',
  'async',
  'await',
  'yield',
  'return',
  'return ',
  '++',
  '&&',
  '||',
  'a.b',
  'className="a//b"',
  '<div ',
  'for (',
  'if (',
  'interface I',
  '<T>',
  '<p>',
  '</p>',
  '<a b=',
  '/>',
  '`',
  '${',
  '`a${x}`',
  '\n',
  '"a//b"',
  "'/* */'",
  '/[//]/',
  '// c\n',
  '/* c */',
  'let x',
  'break ',
  'const ',
  '\\',
  '<!--',
  '-->',
  '/*!\n*/',
];

function generator(seed: number) {
  let state = seed;
  return (limit: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 2 ** 32) * limit);
  };
}

function* mutations(source: string, random: (n: number) => number) {
  // Bound the extra work on bundles. Scan the original in full in all four modes.
  const start = random(Math.max(1, source.length - 4096 + 1));
  const input = source.slice(start, start + 4096);
  const at = random(input.length);
  const left = input.slice(0, at);
  const right = input.slice(at);
  yield left;
  yield right;
  yield left + tokens[random(tokens.length)] + right;
  yield left + right.slice(1);
  yield input.replace(/\r?\n/g, '\r\n');
}

// The dependency corpus may ship no TSX. Keep representative components
// here so the TSX floor is independent of installed package versions.
const tsxFixtures = [
  'function Page() { return (\n<main className="x">a//b</main>); }',
  'const Item = ({name}: Props) => <li>{name}</li>;',
  'function App() { return <Layout><Item<User> /></Layout> }',
  'const children = rows.map(row => <Item key={row.id} />);',
  'root.render(<App url="https://example.org" />);',
  'const view = <div>{ready && <Content />}</div>;',
  'const icon = value || <Icon />;',
  'const label = active ? <b>On</b> : <i>Off</i>;',
  'const text = <div>{/* note */}{title}</div>;',
  'const field = <Input //! keep\n disabled />;',
  'const form = <Input\n // hint\n title="x" />;',
];

function sample(input: string, mode: number, group: string, extra = false, file?: string) {
  return { input, jsx: Boolean(mode & 1), typescript: Boolean(mode & 2), group, extra, file };
}

function* fixedCases() {
  yield sample('a / b', 1, 'boundary', true);
  yield sample('#!/bin/node', 1, 'boundary', true);
  // The probe would close this unterminated Unicode escape.
  yield sample('\\u{', 0, 'boundary', true);
  for (const prefix of boundaries()) {
    for (let mode = 0; mode < 4; mode++) yield sample(prefix + probe, mode, 'boundary', true);
  }
  for (const code of tsxFixtures) yield sample(code + ' // end', 3, 'tsx', true);
}

function* randomCases(files: Source[], seed: number, runs: number) {
  const random = generator(seed);
  for (const { input } of files) {
    for (const variant of mutations(input, random)) yield sample(variant, random(4), 'mutation');
  }
  for (let i = 0; i < runs; i++) {
    let input = '';
    for (let n = random(32) + 3; n > 0; n--) input += tokens[random(tokens.length)] + (random(3) ? ' ' : '');
    yield sample(input + probe, random(4), 'tokens', i % 100 === 0);
  }
}

// Compare the same public outputs and private ranges. Try extra options
// on every boundary and one in a hundred larger inputs.
export function* scannerInputs(files: Corpus, part: keyof Corpus) {
  assert.ok(files.pinned.length >= 1000, 'Only ' + files.pinned.length + ' pinned scanner corpus files');
  if (part === 'pinned') yield* fixedCases();
  for (const [index, { file, input }] of files[part].entries()) {
    for (let mode = 0; mode < 4; mode++) yield sample(input, mode, 'file', index % 100 === 0, file);
  }
  if (part === 'pinned') {
    for (const seed of [260, 20261231]) {
      console.log('Pinned scanner seed:', seed);
      yield* randomCases(files.pinned, seed, 10000);
    }
  } else {
    const seed = Number(process.env.SCANNER_SEED ?? randomInt(2 ** 32));
    const runs = Number(process.env.SCANNER_RUNS ?? 10000);
    assert.ok(Number.isSafeInteger(runs) && runs > 0, 'SCANNER_RUNS must be a positive integer');
    assert.ok(seed === seed >>> 0, 'SCANNER_SEED must be a uint32');
    console.log('SCANNER_SEED=' + seed);
    // Also exercise new cuts of the pinned files on every run.
    yield* randomCases(files.changing, 260, 0);
    yield* randomCases([...files.pinned, ...files.changing], seed, runs);
  }
}
