import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { measure } from '../perf-benchmark/measure.mjs';

const { runs, rows } = measure(process.argv[2]);
const os = process.env.RUNNER_OS ?? process.platform;
const cpu = cpus();
const result = rows.map(({ name, pr }) => ({
  name: `${name} (${os})`,
  unit: 'ms',
  value: pr.median,
  range: `±${pr.iqr.toFixed(2)}`,
  extra: [
    `Median ± IQR of ${name === 'require' ? runs * (rows.length - 1) : runs} fresh processes`,
    `Node ${process.version}, ${cpu[0]?.model} x${cpu.length}`,
  ].join('\n'),
}));
console.log(result);
writeFileSync(join(process.env.RUNNER_TEMP, 'bench-result.json'), JSON.stringify(result));
