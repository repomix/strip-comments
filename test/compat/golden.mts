// node test/compat/golden.mts ./index.js (or the entry point of an unpacked package)
// Only --update records snapshots, always from the pinned npm tarball.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import baseline from 'strip-comments-baseline';
import type { StripOptions } from '../../index.js';
import { entryPoint, frozenLanguages, type Method, methods, result } from './results.mts';

const args = process.argv.slice(2);
if (args.length !== 1) throw new Error('Expected a module path or --update');
const update = args[0] === '--update';
const { default: strip }: { default: typeof import('../../index.js').default } = await import(
  update ? 'strip-comments-baseline' : entryPoint().href
);

const root = new URL('../fixtures/', import.meta.url);
const inputs: [string, string][] = [];
function collect(prefix: string) {
  for (const entry of readdirSync(new URL(prefix, root), { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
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
inputs.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));

const modes: Record<string, StripOptions> = { default: {} };
for (const language of frozenLanguages) modes[language] = { language };
// 2.6.0 read SCSS as sass and had the scanner under its own name.
const renamed: Record<string, StripOptions> = { sass: { language: 'scss' } };
for (const jsx of [true, false]) {
  for (const typescript of [true, false, undefined]) {
    const mode: StripOptions = { language: 'js-scanner', jsx };
    if (typescript !== undefined) mode.typescript = typescript;
    modes[`js-scanner jsx=${jsx} typescript=${typescript ?? 'auto'}`] = mode;
    renamed[`js-scanner jsx=${jsx} typescript=${typescript ?? 'auto'}`] = {
      language: 'javascript',
      typescript: typescript ?? !jsx,
    };
  }
}
const options = [
  {},
  { preserveNewlines: true },
  { keepProtected: true },
  { safe: true },
  { first: true },
  { preserveNewlines: true, keepProtected: true },
  { first: true, keepProtected: true },
];

const url = new URL('../golden/hashes.json', import.meta.url);
const expected: Record<string, string> = update ? {} : JSON.parse(readFileSync(url, 'utf8'));
const hashes: Record<string, string> = {};

// Each label is the method followed by the enabled flags. The #crlf
// suffix is part of the fixture name, just as in the frozen aggregate.
interface Change {
  profiles: string[];
  reason: string;
  fixture: string;
  outputs: Record<string, string[]>;
}
const changes: Change[] = JSON.parse(readFileSync(new URL('../golden/changes.json', import.meta.url), 'utf8'));
const pending = new Map<string, string>();
for (const { profiles, reason, fixture, outputs } of changes) {
  if (!reason.trim() || !profiles.length || !Object.keys(outputs).length) throw new Error('Empty golden change');
  for (const [digest, labels] of Object.entries(outputs)) {
    if (!labels.length) throw new Error('Missing golden labels');
    for (const profile of profiles) {
      for (const label of labels) {
        const id = [profile, fixture, label].join(' / ');
        if (pending.has(id)) throw new Error('Duplicate change: ' + id);
        pending.set(id, digest);
      }
    }
  }
}

function excerpt(value: string, start: number) {
  return (start ? '…' : '') + value.slice(start, start + 160) + (value.length > start + 160 ? '…' : '');
}

async function diagnose(key: string, method: Method, opts: StripOptions, outputs: string[]) {
  for (const [index, [file, input]] of inputs.entries()) {
    const before = result(baseline, method, input, opts);
    const after = outputs[index];
    if (before === after) continue;
    let offset = 0;
    while (before[offset] === after[offset]) offset++;
    const start = Math.max(0, offset - 40);
    console.error(`${key} in ${file} at offset ${offset}`);
    console.error('2.6.0:    ', excerpt(before, start));
    console.error('candidate:', excerpt(after, start));
    return;
  }
  console.error(`${key}: both modules agree. Check the fixture set and recorded hash.`);
}

let diagnosed = false;
for (const [name, mode] of Object.entries(modes)) {
  for (const flags of options) {
    for (const method of methods) {
      const opts = { ...mode, ...flags };
      const label = [method, ...Object.keys(flags)].join(' ');
      const outputs = [];
      const hash = createHash('sha256');
      for (const [file, input] of inputs) {
        let output = result(strip, method, input, update ? opts : { ...opts, ...renamed[name] });
        const id = [name, file, label].join(' / ');
        if (!update && pending.has(id)) {
          const before = result(baseline, method, input, opts);
          if (output === before) throw new Error('Stale change: ' + id);
          if (createHash('sha256').update(output).digest('base64') !== pending.get(id)) {
            throw new Error('Unexpected output: ' + id);
          }
          pending.delete(id);
          // Verify the original output as part of the frozen aggregate too.
          output = before;
        }
        outputs.push(output);
        hash.update(file + '\0' + output + '\0');
      }
      const key = name + ' / ' + label;
      hashes[key] = hash.digest('base64');
      if (!update && !diagnosed && hashes[key] !== expected[key]) {
        await diagnose(key, method, opts, outputs);
        diagnosed = true;
      }
    }
  }
}

if (update) {
  writeFileSync(url, JSON.stringify(hashes, null, 2) + '\n');
} else {
  if (pending.size) throw new Error('Unused change: ' + pending.keys().next().value);
  const keys = new Set([...Object.keys(expected), ...Object.keys(hashes)]);
  const changed = [...keys].filter((key) => hashes[key] !== expected[key]);
  if (changed.length) {
    console.error(`${changed.length} changed hashes:\n${changed.slice(0, 10).join('\n')}`);
    process.exitCode = 1;
  }
}
const count = Object.keys(hashes).length;
console.log(`${count * inputs.length} calls, ${count} hashes`);
