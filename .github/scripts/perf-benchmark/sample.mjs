import { createRequire } from 'node:module';
import { cases, inputFor } from './inputs.mjs';

const [dir, name, side] = process.argv.slice(2);
const require = createRequire(import.meta.url);
const start = performance.now();
const strip = require(dir);
const load = performance.now() - start;

const options = { ...cases[name] };
if ('jsx' in options) {
  // 2.x used the scanner only under this name.
  try {
    strip('', { language: 'js-scanner' });
    options.language = 'js-scanner';
  } catch {}
}
const input = inputFor(name);
const opts = { ...options, preserveNewlines: true };
let elapsed = null;
try {
  const before = performance.now();
  const output = strip(input, opts);
  elapsed = performance.now() - before;
  if (typeof output !== 'string' || !output.length || output.length >= input.length) {
    throw new Error(`${name} did not strip comments`);
  }
} catch (error) {
  const unsupported = `Language "${options.language}" is not supported by strip-comments`;
  if (side !== 'main' || error.message !== unsupported) throw error;
}
console.log(JSON.stringify({ load, elapsed }));
