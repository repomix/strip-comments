// Run from the checkout after npm ci --ignore-scripts && npm run build.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, join, matchesGlob, resolve, sep } from 'node:path';

const require = createRequire(resolve('package.json'));
const release = require('strip-comments-release');
const head = require('./index.js');
const selected = new Set(process.argv.slice(2));
const rows = readFileSync(new URL('repositories.txt', import.meta.url), 'utf8')
  .trim()
  .split('\n')
  .map((s) => s.split(' '));
for (const language of selected) {
  if (!rows.some(([name]) => name === language)) throw new Error('No pinned sample for ' + language);
}

const tmp = realpathSync(tmpdir());
if ((tmp + sep).startsWith(realpathSync('.') + sep)) throw new Error('Use a temporary directory outside this checkout');
const run = mkdtempSync(join(tmp, 'strip-comments-'));
console.log('Evidence in', run);
mkdirSync(join(run, 'cases'));
const version = require('strip-comments-release/package.json').version;
const git = (...args) =>
  execFileSync('git', ['-c', 'core.hooksPath=/dev/null', '-c', 'core.autocrlf=false', ...args], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, GIT_LFS_SKIP_SMUDGE: '1', GIT_TERMINAL_PROMPT: '0' },
  });
const revision = git('rev-parse', 'HEAD').trim() + (git('status', '--porcelain').trim() ? ' (dirty)' : '');
console.log('Release', version, 'vs', revision);

function checkout(dir, repo, sha, patterns) {
  git('init', '-q', dir);
  git('-C', dir, 'remote', 'add', 'origin', 'https://github.com/' + repo + '.git');
  git('-C', dir, 'sparse-checkout', 'set', '--no-cone', ...patterns);
  git('-C', dir, 'fetch', '-q', '--depth=1', '--filter=blob:none', 'origin', sha);
  git('-C', dir, 'checkout', '-q', '--detach', sha);
  if (git('-C', dir, 'rev-parse', 'HEAD').trim() !== sha) throw new Error('Wrong revision in ' + repo);
}

function options(language, file) {
  if (language !== 'javascript' && language !== 'typescript') return { language, preserveNewlines: true };
  const typescript = language === 'typescript';
  return { language: 'js-scanner', typescript, jsx: !typescript || file.endsWith('.tsx'), preserveNewlines: true };
}

const seen = new Set();
const summary = [];
let changed = 0;
for (const [language, repo, sha, ...patterns] of rows) {
  if (selected.size && !selected.has(language)) continue;
  const dir = join(run, language + '-' + repo.replace('/', '__'));
  checkout(dir, repo, sha, patterns);
  let files = 0;
  const start = changed;
  for (const entry of git('-C', dir, 'ls-files', '-t', '-z').split('\0').sort()) {
    if (!entry.startsWith('H ')) continue;
    const file = entry.slice(2);
    if (!patterns.some((pattern) => matchesGlob(basename(file), pattern)) || /\.(min|bundle)\./.test(file)) continue;
    const path = join(dir, file);
    const stat = lstatSync(path);
    if (!stat.isFile() || !stat.size || stat.size > 400_000) continue;
    const bytes = readFileSync(path);
    if (bytes.includes(0)) continue;
    const source = bytes.toString('utf8');
    if (!bytes.equals(Buffer.from(source))) continue;
    const key = language + createHash('sha256').update(bytes).digest('hex');
    if (seen.has(key)) continue;
    seen.add(key);
    files++;
    const opts = options(language, file);
    const before = release(source, opts);
    const after = head(source, opts);
    if (before === after) continue;
    const id = String(++changed).padStart(6, '0');
    writeFileSync(
      join(run, 'cases', id + '.json'),
      JSON.stringify({ language, repo, sha, file, source, release: before, head: after }),
    );
  }
  console.log(language, repo, files, 'files,', changed - start, 'changed');
  summary.push({ language, repo, sha, files, changed: changed - start });
  if (!files) throw new Error('Empty sample in ' + repo);
}
writeFileSync(join(run, 'summary.json'), JSON.stringify({ version, revision, summary }, null, 2));
console.log(seen.size, 'files,', changed, 'changed');
execFileSync('python3', [join(import.meta.dirname, 'judge.py'), run], { stdio: 'inherit' });
