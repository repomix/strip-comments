// node test/support/bench.mts ./build/index.js
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { scanComments } from 'strip-comments-baseline/lib/scanner.js';
import { entryPoint } from '../compat/results.mts';
import { corpus } from './corpus.mts';

const entry = entryPoint();
const groups = ['small', 'large', 'tsx'] as const;
type Group = (typeof groups)[number];
type Times = { baseline: number[]; candidate: number[] };

function documents(group: Group) {
  if (group === 'tsx') {
    // Installed dependencies may contain no TSX.
    return Array.from({ length: 1000 }, (_, i) => ({
      input: `const Row${i} = <T,>({value}: Props<T>) => (
        <Box<T> title="a//b" data-id={value /* id */}>
          {/* label */}<span>{String(value)}</span>
        </Box>
      ); // row\n`,
      jsx: true,
      typescript: true,
    }));
  }
  return corpus()
    .filter((file) => {
      const small = statSync(file).size < 16 * 1024;
      return group === 'small' ? small : !small;
    })
    .map((file) => ({
      input: readFileSync(file, 'utf8'),
      jsx: !/\.[cm]?ts$/.test(file),
      typescript: /\.[cm]?tsx?$/.test(file),
    }));
}

async function measure(group: Group, trial: number) {
  const candidate = await import(new URL('./lib/scanner.js', entry).href);
  const docs = documents(group);
  const times: Times = { baseline: [], candidate: [] };
  const order = ['baseline', 'candidate'] as const;
  for (let pass = 0; pass < 5; pass++) {
    for (const name of (pass + trial) % 2 ? [...order].reverse() : order) {
      const fn: typeof scanComments = name === 'baseline' ? scanComments : candidate.scanComments;
      const start = performance.now();
      for (const doc of docs) {
        if (name === 'baseline') fn(doc.input, doc.jsx, doc.typescript, {});
        else fn(doc.input, doc.jsx, doc.typescript);
      }
      times[name].push(performance.now() - start);
    }
  }
  return times;
}

function stats(times: number[]) {
  times.sort((a, b) => a - b);
  const mid = Math.floor(times.length / 2);
  const median = times.length % 2 ? times[mid] : (times[mid - 1] + times[mid]) / 2;
  return { best: times[0].toFixed(2), median: median.toFixed(2) };
}

if (process.env.BENCH_GROUP) {
  console.log(JSON.stringify(await measure(process.env.BENCH_GROUP as Group, Number(process.env.BENCH_TRIAL))));
} else {
  console.log('scanComments (ms), first pass per process and four warm passes');
  const rows = [];
  for (const group of groups) {
    const trials: Times[] = [];
    for (let trial = 0; trial < 4; trial++) {
      const output = execFileSync(process.execPath, [import.meta.filename, process.argv[2]], {
        encoding: 'utf8',
        env: { ...process.env, BENCH_GROUP: group, BENCH_TRIAL: String(trial) },
      });
      trials.push(JSON.parse(output));
    }
    for (const name of ['baseline', 'candidate'] as const) {
      rows.push({ group, name, pass: 'first', ...stats(trials.map((t) => t[name][0])) });
      rows.push({ group, name, pass: 'warm', ...stats(trials.flatMap((t) => t[name].slice(1))) });
    }
  }
  console.table(rows);
}
