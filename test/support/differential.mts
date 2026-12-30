/**
 * Compares the comment ranges found by `build/lib/scanner.js` with the comments
 * reported by `@babel/parser` (a devDependency, used only for testing).
 *
 * Usage as a script, for a larger local corpus:
 *
 *   node test/support/differential.mts <dir> [<dir> ...]
 *
 * It prints the number of files compared, skipped (Babel could not parse
 * them) and mismatched, and the time the scanner and the regex profile take
 * on the same files.
 */

import fs from 'node:fs';
import path from 'node:path';
import * as babel from '@babel/parser';
import { scanComments } from '../../build/lib/scanner.js';

const EXTENSIONS = new Set(['.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.mts', '.cts']);
const NO_JSX = new Set(['.ts', '.mts', '.cts']);
const MAX_SIZE = 2e6;

const isJsx = (file: string) => !NO_JSX.has(path.extname(file));
const isTypeScript = (file: string) => /\.[mc]?tsx?$/.test(file);

/**
 * Returns Babel's comment ranges as `[start, end, ...]`, or `null` if Babel
 * cannot parse the source.
 */

const babelRanges = (input: string, file: string) => {
  const ext = path.extname(file);
  const plugins: babel.ParserPlugin[] = /ts$|tsx$/.test(ext) ? ['typescript'] : [];
  if (isJsx(file)) plugins.push('jsx');
  plugins.push('decorators-legacy', 'explicitResourceManagement' as babel.ParserPlugin);
  const options = { plugins, attachComment: false, allowReturnOutsideFunction: true };
  let ast: ReturnType<typeof babel.parse>;
  try {
    ast = babel.parse(input, { ...options, sourceType: 'module' });
  } catch {
    try {
      ast = babel.parse(input, { ...options, sourceType: 'script' });
    } catch {
      return null;
    }
  }
  const ranges = [];
  for (const comment of ast.comments as { start: number; end: number }[]) {
    // Babel also reports HTML-like comments (`<!--`), which the scanner keeps.
    if (input.startsWith('//', comment.start) || input.startsWith('/*', comment.start)) {
      ranges.push(comment.start, comment.end);
    }
  }
  return ranges;
};

const walk = (dir: string, files: string[] = []) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!entry.name.startsWith('.')) walk(full, files);
    } else if (entry.isFile() && EXTENSIONS.has(path.extname(entry.name))) {
      files.push(full);
    }
  }
  return files;
};

/**
 * Compares the given files.
 */

type Doc = { input: string; jsx: boolean; typescript: boolean };

const compareFiles = (files: string[]) => {
  const result = { files: 0, skipped: 0, bytes: 0, comments: 0, mismatches: [] as string[], docs: [] as Doc[] };
  for (const file of files) {
    const input = fs.readFileSync(file, 'utf8');
    if (input.length > MAX_SIZE) continue;
    const expected = babelRanges(input, file);
    if (expected === null) {
      result.skipped++;
      continue;
    }
    const jsx = isJsx(file);
    result.files++;
    result.bytes += input.length;
    result.comments += expected.length / 2;
    result.docs.push({ input, jsx, typescript: isTypeScript(file) });
    if (scanComments(input, jsx, isTypeScript(file)).join(',') !== expected.join(',')) {
      result.mismatches.push(file);
    }
  }
  return result;
};

/**
 * Compares every JS-family file under `dirs`.
 */

const compare = (dirs: string[]) => compareFiles(dirs.flatMap((dir) => walk(dir)));

export { babelRanges, compare, compareFiles, isJsx };

if (process.argv[1] === import.meta.filename) {
  const { default: strip } = await import('../../index.js');
  const result = compare(process.argv.slice(2));
  const { docs, mismatches, ...stats } = result;
  console.log({ ...stats, mismatches: mismatches.length });
  for (const file of mismatches) console.log('  mismatch:', file);

  const bench = (name: string, fn: (doc: Doc) => void) => {
    let best = Infinity;
    for (let run = 0; run < 5; run++) {
      const start = process.hrtime.bigint();
      for (const doc of docs) fn(doc);
      best = Math.min(best, Number(process.hrtime.bigint() - start) / 1e6);
    }
    console.log(`${name.padEnd(12)} ${best.toFixed(1)} ms  ${(stats.bytes / 1e3 / best).toFixed(0)} MB/s`);
  };
  const run =
    (language: string) =>
    ({ input, jsx, typescript }: Doc) => {
      try {
        strip(input, { language, jsx, typescript, preserveNewlines: true });
      } catch {
        // the regex profile throws on some inputs; ignore for timing
      }
    };
  bench('javascript', run('javascript'));
  bench('js-scanner', run('js-scanner'));
}
