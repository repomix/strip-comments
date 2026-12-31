import assert from 'node:assert/strict';
import { randomInt } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import baseline from 'strip-comments-baseline';
import { scanComments } from 'strip-comments-baseline/lib/scanner.js';
import { corpus } from '../support/corpus.mts';
import { entryPoint, result } from './results.mts';

const entry = entryPoint();
const { default: strip }: { default: typeof baseline } = await import(entry.href);
const { Kind }: typeof import('../../src/lib/comments') = await import(new URL('./lib/comments.js', entry).href);
const candidate: typeof import('../../src/lib/scanner') = await import(new URL('./lib/scanner.js', entry).href);
const { scanFull }: typeof import('../../src/lib/scanner/scan') = await import(
  new URL('./lib/scanner/scan.js', entry).href
);
const { skim }: typeof import('../../src/lib/scanner/skim') = await import(
  new URL('./lib/scanner/skim.js', entry).href
);
const runs = Number(process.env.SCANNER_RUNS ?? 10000);
const seeds = [260, Number(process.env.SCANNER_SEED ?? randomInt(2 ** 32))];
assert.ok(Number.isSafeInteger(runs) && runs > 0, 'SCANNER_RUNS must be a positive integer');
assert.ok(
  seeds.every((s) => s === s >>> 0),
  'SCANNER_SEED must be a uint32',
);
console.log('Scanner seeds:', seeds.join(', '));

function scan(fn: typeof scanComments, input: string, jsx: boolean, typescript: boolean) {
  const metadata: NonNullable<Parameters<typeof scanComments>[3]> = { captureCandidates: true };
  try {
    if (fn === scanComments) {
      const ranges = fn(input, jsx, typescript, metadata);
      return { ranges, error: undefined, ...metadata };
    }
    // Project the triples back to all four fields compared against 2.6.0.
    // That scanner returned before capturing candidates for a hashbang alone.
    const found = fn(input, jsx, typescript);
    const ranges: number[] = [];
    if (!/^#![^\n\r\u2028\u2029]*$/.test(input)) metadata.candidates = [];
    for (let i = 0; i < found.length; i += 3) {
      const kind = found[i];
      const start = found[i + 1];
      const end = found[i + 2];
      const block = input[start + 1] === '*';
      const protectedMark = /^(?:\/\/|\/\*\*?)!/.test(input.slice(start, start + 4));
      assert.equal(!!(kind & Kind.Line), !block);
      assert.equal(!!(kind & Kind.Protected), protectedMark);
      metadata.candidates?.push(start, end);
      if (kind & Kind.Uncertain) {
        metadata.kept ??= [];
        metadata.kept.push(start);
      } else ranges.push(start, end);
      if (kind & Kind.JsxTag) {
        metadata.tagComments ??= new Set();
        metadata.tagComments.add(start);
      }
    }
    return { ranges, error: undefined, ...metadata };
  } catch (error) {
    return {
      ranges: undefined,
      error: error instanceof Error ? [error.constructor.name, error.name, error.message] : error,
      ...metadata,
    };
  }
}

const flags = [{}, { safe: true }, { keepProtected: true }, { first: true }, { typescript: undefined }];
// Every file goes through strip() once per mode. Only some try the other options.
const defaults = flags.slice(0, 1);
let comparisons = 0;
let shortest: { input: string; seed: number; jsx: boolean; typescript: boolean; field: string } | undefined;

function compare(input: string, mode: number, seed: number, optionSets: typeof flags) {
  if (shortest && shortest.input.length <= input.length) return;
  const jsx = Boolean(mode & 1);
  const typescript = Boolean(mode & 2);
  comparisons++;
  const before = scan(scanComments, input, jsx, typescript);
  const after = scan(candidate.scanComments, input, jsx, typescript);
  const full = scan(scanFull, input, jsx, typescript);
  for (const field of ['error', 'ranges', 'candidates', 'kept', 'tagComments'] as const) {
    if (!isDeepStrictEqual(full[field], after[field])) {
      shortest = { input, seed, jsx, typescript, field: 'skim vs full ' + field };
      return;
    }
    if (!isDeepStrictEqual(before[field], after[field])) {
      shortest = { input, seed, jsx, typescript, field };
      return;
    }
  }
  for (const options of optionSets) {
    if ('typescript' in options && typescript !== !jsx) continue;
    // The name is new, and only this option keeps the lines of 2.x.
    const opts = { language: 'js-scanner', jsx, typescript, ...options, preserveNewlines: true };
    const now = { ...opts, language: 'javascript', typescript };
    if (result(baseline, 'strip', input, opts) !== result(strip, 'strip', input, now)) {
      shortest = { input, seed, jsx, typescript, field: 'strip ' + JSON.stringify(opts) };
      return;
    }
  }
}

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

const files = corpus();
assert.ok(files.length >= 1000, `Only ${files.length} scanner corpus files`);
// The historical candidates field is empty for division and absent for a hashbang alone.
compare('a / b', 1, seeds[0], flags);
compare('#!/bin/node', 1, seeds[0], flags);
// The probe would close this unterminated Unicode escape.
compare('\\u{', 0, seeds[0], flags);
for (const prefix of boundaries()) {
  for (let mode = 0; mode < 4; mode++) compare(prefix + probe, mode, seeds[0], flags);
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
  'const form = <Input\n // hint\n title="x" />;',
];
let tsxHandled = 0;
for (const code of tsxFixtures) {
  const input = code + ' // end';
  if (skim(input, true, true, code.length + 1)) tsxHandled++;
  compare(input, 3, seeds[0], flags);
}
let marked = 0;
let handled = 0;
const generators = seeds.map(generator);
for (const [index, file] of files.entries()) {
  const input = readFileSync(file, 'utf8');
  const last = Math.max(input.lastIndexOf('//'), input.lastIndexOf('/*'));
  const start = input.startsWith('#!') ? input.search(/[\r\n\u2028\u2029]/) : 0;
  if (start >= 0 && last >= start) {
    marked++;
    if (skim(input, !/\.[cm]?ts$/.test(file), /\.[cm]?tsx?$/.test(file), last, start)) handled++;
  }
  for (let mode = 0; mode < 4; mode++) compare(input, mode, seeds[0], index % 100 === 0 ? flags : defaults);
  for (const [i, random] of generators.entries()) {
    for (const variant of mutations(input, random)) compare(variant, random(4), seeds[i], []);
  }
}
for (const [index, seed] of seeds.entries()) {
  const random = generators[index];
  for (let i = 0; i < runs; i++) {
    let input = '';
    for (let n = random(32) + 3; n > 0; n--) input += tokens[random(tokens.length)] + (random(3) ? ' ' : '');
    compare(input + probe, random(4), seed, i % 100 === 0 ? flags : []);
  }
}
console.log(`${files.length} files, ${comparisons} scanner comparisons with 2.6.0`);
console.log(`Skim handled ${handled}/${marked} files with markers`);
console.log(`Skim handled ${tsxHandled}/${tsxFixtures.length} TSX fixtures`);
assert.ok(tsxHandled / tsxFixtures.length >= 0.9, 'Too few TSX fixtures handled by skim');
assert.ok(handled / marked >= 0.9, 'Too few files handled by skim');
if (shortest) {
  console.error('Shortest difference:', JSON.stringify(shortest));
  process.exitCode = 1;
}
