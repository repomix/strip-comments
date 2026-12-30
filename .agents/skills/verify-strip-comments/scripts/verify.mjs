// Run from the checkout after npm ci --ignore-scripts && npm run build.
import { execFile, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, join, matchesGlob, resolve, sep } from 'node:path';
import { promisify } from 'node:util';

const require = createRequire(resolve('package.json'));
const release = require('strip-comments-release');
const head = require('./index.js');
const selected = new Set(process.argv.slice(2));
const ci = selected.delete('--ci');
const rows = readFileSync(new URL('repositories.txt', import.meta.url), 'utf8')
  .trim()
  .split('\n')
  .filter(Boolean)
  .map((s) => s.split(' '))
  .filter(([name]) => !selected.size || selected.has(name));
for (const language of selected) {
  if (!rows.some(([name]) => name === language)) throw new Error(`No pinned sample for ${language}`);
}

const tmp = realpathSync(tmpdir());
if ((tmp + sep).startsWith(realpathSync('.') + sep)) throw new Error('Use a temporary directory outside this checkout');
const run = mkdtempSync(join(tmp, 'strip-comments-'));
console.log('Evidence in', run);
mkdirSync(join(run, 'cases'));
const version = require('strip-comments-release/package.json').version;
const exec = promisify(execFile);
async function git(...args) {
  const config = ['-c', 'core.hooksPath=/dev/null', '-c', 'core.autocrlf=false', '-c', 'credential.helper='];
  const { stdout } = await exec('git', [...config, ...args], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, GIT_LFS_SKIP_SMUDGE: '1', GIT_TERMINAL_PROMPT: '0' },
  });
  return stdout;
}
const commit = (await git('rev-parse', 'HEAD')).trim();
const revision = commit + ((await git('status', '--porcelain')).trim() ? ' (dirty)' : '');
console.log('Release', version, 'vs', revision);

async function checkout([language, repo, sha, ...patterns]) {
  if (!/^[a-f0-9]{40}$/.test(sha)) throw new Error(`Expected a pinned commit for ${repo}`);
  const dir = join(run, `${language}-${repo.replace('/', '__')}`);
  await git('init', '-q', dir);
  await git('-C', dir, 'remote', 'add', 'origin', `https://github.com/${repo}.git`);
  await git('-C', dir, 'sparse-checkout', 'set', '--no-cone', ...patterns);
  await git('-C', dir, 'fetch', '-q', '--depth=1', '--no-tags', '--filter=blob:none', 'origin', sha);
  await git('-C', dir, 'checkout', '-q', '--detach', sha);
  if ((await git('-C', dir, 'rev-parse', 'HEAD')).trim() !== sha) throw new Error(`Wrong revision in ${repo}`);
  const files = [];
  const entries = await git('-C', dir, 'ls-files', '-t', '-z');
  for (const entry of entries.split('\0').sort()) {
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
    files.push([file, source]);
  }
  return files;
}

// 2.x reads SCSS as sass and uses its scanner only as js-scanner.
function headOptions(options, file) {
  if (options.language === 'js-scanner') return { ...options, language: 'javascript' };
  return options.language === 'sass' && file.endsWith('.scss') ? { ...options, language: 'scss' } : options;
}

function options(language, file) {
  if (language !== 'javascript' && language !== 'typescript') return { language, preserveNewlines: true };
  const typescript = language === 'typescript';
  return { language: 'js-scanner', typescript, jsx: !typescript || file.endsWith('.tsx'), preserveNewlines: true };
}

// Cache data only, never Git configuration or a working tree. Each checkout
// has a separate file so we can read one repository at a time on a cache hit.
const cache = ci && join(process.env.RUNNER_TEMP, 'samples');
const cacheFile = (row) => join(cache, `${createHash('sha256').update(row.join(' ')).digest('hex')}.json`);
if (ci) {
  mkdirSync(cache, { recursive: true });
  const pending = rows.values();
  async function fetchSamples() {
    for (const row of pending) {
      const path = cacheFile(row);
      if (existsSync(path)) continue;
      console.log('Fetching', row[1]);
      writeFileSync(path, JSON.stringify(await checkout(row)));
    }
  }
  await Promise.all(Array.from({ length: 5 }, fetchSamples));
}

const seen = new Set();
const summary = [];
let changed = 0;
for (const row of rows) {
  const [language, repo, sha] = row;
  const inputs = ci ? JSON.parse(readFileSync(cacheFile(row), 'utf8')) : await checkout(row);
  let files = 0;
  const start = changed;
  for (const [file, source] of inputs) {
    const key = language + createHash('sha256').update(source).digest('hex');
    if (seen.has(key)) continue;
    seen.add(key);
    files++;
    const opts = options(language, file);
    const before = release(source, opts);
    const after = head(source, headOptions(opts, file));
    if (before === after) continue;
    const id = String(++changed).padStart(6, '0');
    writeFileSync(
      join(run, 'cases', `${id}.json`),
      JSON.stringify({ language, repo, sha, file, source, release: before, head: after }),
    );
  }
  console.log(language, repo, files, 'files,', changed - start, 'changed');
  summary.push({ language, repo, sha, files, changed: changed - start });
  if (!files) throw new Error(`Empty sample in ${repo}`);
}
if (!seen.size) throw new Error('No files compared');
writeFileSync(join(run, 'summary.json'), JSON.stringify({ version, revision, summary }, null, 2));
console.log(seen.size, 'files,', changed, 'changed');
if (ci) {
  const { report } = await import('./report.mjs');
  const dir = join(process.env.RUNNER_TEMP, 'report');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'real-files.txt'), report(run));
} else {
  execFileSync('python3', [join(import.meta.dirname, 'judge.py'), run], { stdio: 'inherit' });
}
