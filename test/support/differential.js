'use strict';

/**
 * Compares the comment ranges found by `lib/scanner.js` with the comments
 * reported by `@babel/parser` (a devDependency, used only for testing).
 *
 * Usage as a script, for a larger local corpus:
 *
 *   node test/support/differential.js <dir> [<dir> ...]
 *
 * It prints the number of files compared, skipped (Babel could not parse
 * them) and mismatched, and the time the scanner and the regex profile take
 * on the same files.
 */

const fs = require('fs');
const path = require('path');
const babel = require('@babel/parser');
const { scanComments } = require('../../lib/scanner');

const EXTENSIONS = new Set(['.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.mts', '.cts']);
const NO_JSX = new Set(['.ts', '.mts', '.cts']);
const MAX_SIZE = 2e6;

const isJsx = file => !NO_JSX.has(path.extname(file));
const isTypeScript = file => /\.[mc]?tsx?$/.test(file);

/**
 * Returns Babel's comment ranges as `[start, end, ...]`, or `null` if Babel
 * cannot parse the source.
 */

const babelRanges = (input, file) => {
  const ext = path.extname(file);
  const plugins = /ts$|tsx$/.test(ext) ? ['typescript'] : [];
  if (isJsx(file)) plugins.push('jsx');
  plugins.push('decorators-legacy', 'explicitResourceManagement');
  const options = { plugins, attachComment: false, allowReturnOutsideFunction: true };
  let ast;
  try {
    ast = babel.parse(input, { ...options, sourceType: 'module' });
  } catch (err) {
    try {
      ast = babel.parse(input, { ...options, sourceType: 'script' });
    } catch (err2) {
      return null;
    }
  }
  const ranges = [];
  for (const comment of ast.comments) {
    // Babel also reports HTML-like comments (`<!--`), which the scanner keeps.
    if (input.startsWith('//', comment.start) || input.startsWith('/*', comment.start)) {
      ranges.push(comment.start, comment.end);
    }
  }
  return ranges;
};

const walk = (dir, files = []) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== '.git') walk(full, files);
    } else if (entry.isFile() && EXTENSIONS.has(path.extname(entry.name))) {
      files.push(full);
    }
  }
  return files;
};

/**
 * Compares the given files.
 */

const compareFiles = files => {
  const result = { files: 0, skipped: 0, bytes: 0, comments: 0, mismatches: [], docs: [] };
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

const compare = dirs => compareFiles(dirs.flatMap(dir => walk(dir)));

// Optional path to a release scanner for differential property runs.
const baseline = process.env.SCANNER_BASELINE && require(process.env.SCANNER_BASELINE);

// Only the exact Babel prefix before an explicitly uncertain opener may
// be returned. This never permits skipping a mismatch before the opener.
const checkRanges = (input, file) => {
  const expected = babelRanges(input, file);
  let stop = input.length;
  const actual = scanComments(input, isJsx(file), isTypeScript(file), { onKeep(at) { stop = at; } });
  const assert = require('assert');
  assert.ok(expected, input);
  if (baseline && actual.length < expected.length) {
    const old = baseline.scanComments(input, isJsx(file), isTypeScript(file));
    assert.deepStrictEqual(actual, old.slice(0, actual.length), input);
  }
  while (expected.length && expected[expected.length - 2] >= stop) expected.length -= 2;
  assert.deepStrictEqual(actual, expected, input);
};

module.exports = { babelRanges, compare, compareFiles, isJsx, checkRanges };

if (require.main === module) {
  const strip = require('../..');
  const result = compare(process.argv.slice(2));
  const { docs, mismatches, ...stats } = result;
  console.log({ ...stats, mismatches: mismatches.length });
  for (const file of mismatches) console.log('  mismatch:', file);

  const bench = (name, fn) => {
    let best = Infinity;
    for (let run = 0; run < 5; run++) {
      const start = process.hrtime.bigint();
      for (const doc of docs) fn(doc);
      best = Math.min(best, Number(process.hrtime.bigint() - start) / 1e6);
    }
    console.log(`${name.padEnd(12)} ${best.toFixed(1)} ms  ${(stats.bytes / 1e3 / best).toFixed(0)} MB/s`);
  };
  const run = language => ({ input, jsx, typescript }) => {
    try {
      strip(input, { language, jsx, typescript, preserveNewlines: true });
    } catch (err) {
      // the regex profile throws on some inputs; ignore for timing
    }
  };
  bench('javascript', run('javascript'));
  bench('js-scanner', run('js-scanner'));
}
