// Run from the built checkout. Ruby parses these strings but never evaluates them.
import { execFileSync } from 'node:child_process';
import { closeSync, mkdtempSync, openSync, readFileSync, realpathSync, statSync, writeSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';

const require = createRequire(resolve('package.json'));
const release = require('strip-comments-release');
const strip = require('./index.js');
const statements = readFileSync(new URL('ruby-statements.txt', import.meta.url), 'utf8')
  .replaceAll('\r\n', '\n')
  .trimEnd()
  .split('\n%%\n');

function* programs() {
  yield* statements;
  for (const a of statements) for (const b of statements) yield `${a}\n${b}`;

  // Keep the seed, arithmetic and repeated draws stable across revisions.
  let seed = 7;
  function pick() {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return statements[seed % statements.length];
  }
  for (let i = 0; i < 20_000; i++) {
    yield [pick(), pick(), pick(), pick()].join(i % 2 ? '\n' : "\n# note it's\n");
  }
}

const tmp = realpathSync(tmpdir());
if ((tmp + sep).startsWith(realpathSync('.') + sep)) throw new Error('Use a temporary directory outside this checkout');
const dir = mkdtempSync(join(tmp, 'ruby-statements-'));
const diff = join(dir, 'differences.jsonl');
const worse = join(dir, 'worse.jsonl');
console.log('Comparing release', require('strip-comments-release/package.json').version, 'with ./index.js');
console.log('Evidence in', dir);
const log = openSync(diff, 'wx');
const options = { language: 'ruby', preserveNewlines: true };
let total = 0;
let changed = 0;
for (const program of programs()) {
  const input = `${program}\nputs "end #{id}/x" # c\n`;
  const before = release(input, options);
  const head = strip(input, options);
  total++;
  if (before === head) continue;
  changed++;
  writeSync(log, `${JSON.stringify({ group: 'ruby / statements', input, release: before, head })}\n`);
}
closeSync(log);
console.log(statements.length, 'statements,', total, 'programs,', changed, 'changed');
execFileSync('ruby', [join(import.meta.dirname, 'ripper.rb'), diff, worse], { stdio: 'inherit' });
if (statSync(worse).size) {
  console.error('Inspect every regression in', worse);
  process.exitCode = 1;
}
