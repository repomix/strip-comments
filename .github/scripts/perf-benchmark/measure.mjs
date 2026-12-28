import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { cases } from './inputs.mjs';

function stats(values) {
  const sorted = values.toSorted((a, b) => a - b);
  const quantile = (p) => {
    const index = (sorted.length - 1) * p;
    const low = Math.floor(index);
    return sorted[low] + (sorted[Math.ceil(index)] - sorted[low]) * (index - low);
  };
  // Some timings have two peaks, and a median jumps between them from run to run.
  // Average the middle 80% instead.
  const cut = Math.floor(sorted.length * 0.1);
  const middle = sorted.slice(cut, sorted.length - cut);
  const mean = middle.reduce((sum, value) => sum + value, 0) / middle.length;
  return { mean, iqr: quantile(0.75) - quantile(0.25) };
}

export function measure(candidate, baseline) {
  const runs = Number(process.env.BENCH_RUNS ?? 40);
  if (!Number.isInteger(runs) || runs < 1) throw new Error('Invalid BENCH_RUNS');
  const dirs = { pr: resolve(candidate) };
  if (baseline) dirs.main = resolve(baseline);
  const names = Object.keys(cases);
  const samples = Object.fromEntries(['require', ...names].map((name) => [name, { pr: [], main: [] }]));
  for (let i = 0; i < runs; i++) {
    console.error(`Run ${i + 1}/${runs}`);
    const sides = Object.keys(dirs);
    if (i % 2) sides.reverse();
    for (const name of names) {
      for (const side of sides) {
        const args = [join(import.meta.dirname, 'sample.mjs'), dirs[side], name, side];
        const { load, elapsed } = JSON.parse(execFileSync(process.execPath, args, { timeout: 30000 }));
        samples.require[side].push(load);
        if (elapsed !== null) samples[name][side].push(elapsed);
      }
    }
    names.push(names.shift());
  }
  const rows = Object.entries(samples).map(([name, { pr, main }]) => {
    if (main.length && main.length !== pr.length) throw new Error(`Inconsistent support for ${name}`);
    return { name, pr: stats(pr), main: main.length ? stats(main) : null };
  });
  return { runs, rows };
}
