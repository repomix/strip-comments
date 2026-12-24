// node test/compat/golden.mjs ./index.js (or the entry point of an unpacked package)
// Only --update records snapshots, always from the pinned npm tarball.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { languages, methods, result } from './results.mjs';

const args = process.argv.slice(2);
if (args.length !== 1) throw new Error('Expected a module path or --update');
const update = args[0] === '--update';
const { default: strip } = await import(update ? 'strip-comments-baseline' : pathToFileURL(resolve(args[0])));

const root = new URL('../fixtures/', import.meta.url);
const inputs = [];
function collect(prefix) {
  for (const entry of readdirSync(new URL(prefix, root), { withFileTypes: true })) {
    const file = prefix + entry.name;
    if (entry.isDirectory()) {
      collect(file + '/');
    } else if (entry.isFile()) {
      const lf = readFileSync(new URL(file, root), 'utf8').replace(/\r\n/g, '\n');
      inputs.push([file, lf], [file + '#crlf', lf.replace(/\n/g, '\r\n')]);
    }
  }
}
collect('');
inputs.sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);

const modes = { default: {} };
for (const language of languages) modes[language] = { language };
for (const jsx of [true, false]) {
  for (const typescript of [true, false, undefined]) {
    const mode = { language: 'js-scanner', jsx };
    if (typescript !== undefined) mode.typescript = typescript;
    modes[`js-scanner jsx=${jsx} typescript=${typescript ?? 'auto'}`] = mode;
  }
}
const options = [
  {}, { preserveNewlines: true }, { keepProtected: true }, { safe: true }, { first: true },
  { preserveNewlines: true, keepProtected: true }, { first: true, keepProtected: true }
];

// Show each language on its own fixture, grouping identical strings across calls.
const examples = {
  default: 'banner.js',
  javascript: 'strip-all.js',
  html: 'html/multiline.html',
  'js-scanner jsx=true typescript=auto': 'scanner/adversarial.txt'
};
for (const [file] of inputs) {
  if (file.startsWith('other/') && file.endsWith('.txt')) examples[file.slice(6, -4).toLowerCase()] = file;
}

const hashes = {};
const samples = new Map();
for (const [name, mode] of Object.entries(modes)) {
  for (const flags of options) {
    for (const method of methods) {
      const opts = { ...mode, ...flags };
      if (method === 'parse') Object.assign(opts, { line: true, block: true });
      const label = [method, ...Object.keys(flags)].join(' ');
      const hash = createHash('sha256');
      for (const [file, input] of inputs) {
        const output = result(strip, method, input, opts);
        hash.update(file + '\0' + output + '\0');
        if (examples[name] === file && method !== 'parse' && !flags.first && !flags.safe) {
          if (!samples.has(name)) samples.set(name, new Map());
          const groups = samples.get(name);
          if (!groups.has(output)) groups.set(output, []);
          groups.get(output).push(label);
        }
      }
      hashes[name + ' / ' + label] = hash.digest('base64');
    }
  }
}

const text = {};
for (const [name, groups] of samples) {
  text[name + ' / ' + examples[name]] = [...groups].map(([output, calls]) => {
    const value = JSON.parse(output);
    return typeof value === 'string' ? { calls, lines: value.split('\n') } : { calls, ...value };
  });
}
for (const [file, actual] of Object.entries({ hashes, text })) {
  const url = new URL(`../golden/${file}.json`, import.meta.url);
  if (update) {
    writeFileSync(url, JSON.stringify(actual, null, 2) + '\n');
    continue;
  }
  const expected = JSON.parse(readFileSync(url, 'utf8'));
  const keys = new Set([...Object.keys(expected), ...Object.keys(actual)]);
  const changed = [...keys].filter(key => JSON.stringify(actual[key]) !== JSON.stringify(expected[key]));
  if (changed.length) {
    console.error(`${changed.length} changed entries in ${file}.json:\n${changed.slice(0, 10).join('\n')}`);
    process.exitCode = 1;
  }
}
const count = Object.keys(hashes).length;
console.log(`${count * inputs.length} calls, ${count} hashes, ${samples.size} text samples`);
