import { appendFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { table } from './format.mjs';
import { measure } from './measure.mjs';

const [pr, main] = process.argv.slice(2);
if (!main) throw new Error('Expected PR and main package directories');
const result = measure(pr, main);
const summary = table({ [process.env.RUNNER_OS ?? process.platform]: result });
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
writeFileSync(join(process.env.RUNNER_TEMP, process.env.RESULT_FILE ?? 'bench-result.json'), JSON.stringify(result));
