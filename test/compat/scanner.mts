import assert from 'node:assert/strict';
import { splitCorpus } from '../support/corpus.mts';
import { scannerInputs } from '../support/scanner-inputs.mts';
import { readChanges } from './changes.mts';
import { entryPoint, referenceScanner } from './results.mts';

const entry = entryPoint();
const { Kind }: typeof import('../../src/lib/comments') = await import(new URL('./lib/comments.js', entry).href);
const { scanComments }: typeof import('../../src/lib/scanner') = await import(new URL('./lib/scanner.js', entry).href);
const { scanFull }: typeof import('../../src/lib/scanner/scan') = await import(
  new URL('./lib/scanner/scan.js', entry).href
);
const { skim }: typeof import('../../src/lib/scanner/skim') = await import(
  new URL('./lib/scanner/skim.js', entry).href
);

// Published packages expose only public functions. CI builds the base revision
// to detect changed candidates, uncertainty or JSX tags even when output agrees.
const reference = await referenceScanner();
let differences = 0;
const examples = new Map<string, string>();

function compareRanges(input: string, jsx: boolean, typescript: boolean, found: number[], base: number[]) {
  let i = 0;
  while (i < found.length && found[i] === base[i]) i++;
  if (i === found.length && i === base.length) return;
  differences++;
  if (examples.size >= 3) return;

  // Report the first differing triple and some context, once per snippet.
  i -= i % 3;
  const at = Math.min(found[i + 1] ?? Infinity, base[i + 1] ?? Infinity);
  const text = input.slice(Math.max(0, at - 40), at + 60);
  examples.set(
    text,
    JSON.stringify({ jsx, typescript, text, base: base.slice(i, i + 3), head: found.slice(i, i + 3) }),
  );
}

function checkRanges(input: string, found: number[]) {
  assert.equal(found.length % 3, 0);
  let last = 0;
  for (let i = 0; i < found.length; i += 3) {
    const kind = found[i];
    const start = found[i + 1];
    const end = found[i + 2];
    assert.ok(last <= start && start < end && end <= input.length);
    const opener = input.slice(start, start + 4);
    assert.match(opener, /^\/[/*]/);
    assert.equal(!!(kind & Kind.Line), opener[1] === '/');
    assert.equal(!!(kind & Kind.Protected), /^(?:\/\/|\/\*\*?)!/.test(opener));
    last = end;
  }
}

let comparisons = 0;
let marked = 0;
let handled = 0;
let tsx = 0;
let tsxHandled = 0;
const files = splitCorpus();
function* cases() {
  yield* scannerInputs(files, 'pinned');
  yield* scannerInputs(files, 'changing');
}

for (const { input, jsx, typescript, group, file } of cases()) {
  try {
    const found = scanComments(input, jsx, typescript);
    assert.deepEqual(found, scanFull(input, jsx, typescript), 'skim vs full');
    checkRanges(input, found);
    if (reference) compareRanges(input, jsx, typescript, found, reference(input, jsx, typescript));
    comparisons++;
    if (group === 'tsx') {
      tsx++;
      if (skim(input, true, true, input.lastIndexOf('//'))) tsxHandled++;
    }
    // Count each real file once with its native syntax.
    if (file && jsx === !/\.[cm]?ts$/.test(file) && typescript === /\.[cm]?tsx?$/.test(file)) {
      const last = Math.max(input.lastIndexOf('//'), input.lastIndexOf('/*'));
      const start = input.startsWith('#!') ? input.search(/[\r\n\u2028\u2029]/) : 0;
      if (start >= 0 && last >= start) {
        marked++;
        if (skim(input, jsx, typescript, last, start)) handled++;
      }
    }
  } catch (error) {
    console.error('Scanner case:', JSON.stringify({ group, file, jsx, typescript, input: input.slice(0, 4096) }));
    throw error;
  }
}
if (differences) {
  const { recorded } = readChanges();
  const message = [differences + ' scanner cases differ from base', ...examples.values()].join('\n');
  if (recorded.has('javascript') || recorded.has('vue') || recorded.has('svelte')) {
    console.warn('::warning::' + message.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A'));
  } else {
    console.error(message);
    process.exitCode = 1;
  }
}
const total = files.pinned.length + files.changing.length;
console.log(total + ' files, ' + comparisons + ' range checks' + (reference ? ' against base' : ''));
console.log('Skim handled ' + handled + '/' + marked + ' files with markers');
console.log('Skim handled ' + tsxHandled + '/' + tsx + ' TSX fixtures');
assert.ok(tsxHandled / tsx >= 0.9, 'Too few TSX fixtures handled by skim');
assert.ok(handled / marked >= 0.9, 'Too few files handled by skim');
