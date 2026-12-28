import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { measure } from '../perf-benchmark/measure.mjs';

const [current, reference] = process.argv.slice(2);
if (!reference) throw new Error('Expected current and reference package directories');
const { runs, rows } = measure(current, reference);
const os = process.env.RUNNER_OS ?? process.platform;
const cpu = cpus();
// A language that the reference does not support has nothing to compare with.
const result = rows
  .filter(({ main }) => main)
  .map(({ name, pr, main }) => ({
    name: `${name} (${os})`,
    unit: '% of 2.9.0',
    value: Number(((pr.mean / main.mean) * 100).toFixed(1)),
    extra: [
      `${main.mean.toFixed(2)} ms with 2.9.0, ${pr.mean.toFixed(2)} ms now`,
      `Mean of the middle 80% of ${name === 'require' ? runs * (rows.length - 1) : runs} fresh processes each`,
      `Node ${process.version}, ${cpu[0]?.model} x${cpu.length}`,
    ].join('\n'),
  }));
console.log(result);
writeFileSync(join(process.env.RUNNER_TEMP, 'bench-result.json'), JSON.stringify(result));
