import type { StripOptions } from '../../../index.js';
import { Kind, removableBlock } from '../comments.js';
import { blockRun, type Edges, wholeInput } from '../lines.js';
import {
  FIRST_LINE_BREAK,
  ID_CODES,
  isIdPart,
  isIdStart,
  isLineTerminator,
  isSpace,
  LINE_BREAKS_REGEX,
} from './chars.js';

// Punctuators that can span the gap left by a block comment.
const JOINED_OPERATORS = new Set([
  '++',
  '--',
  '**',
  '&&',
  '||',
  '??',
  '==',
  '!=',
  '=>',
  '<<',
  '>>',
  '<=',
  '>=',
  '+=',
  '-=',
  '*=',
  '%=',
  '&=',
  '|=',
  '^=',
]);

const needsSeparator = (input: string, left: number, right: number) => {
  if (left < 0 || right >= input.length) return false;
  const a = input[left];
  const b = input[right];
  const l = input.charCodeAt(left);
  const r = input.charCodeAt(right);
  if (isSpace(l) || isSpace(r)) return false;
  if (isIdPart(r) || b === '\\') {
    if (isIdPart(l)) return true;
    if (a === '}') {
      let start = left - 1;
      while (start >= 0 && /[a-fA-F0-9]/.test(input[start])) start--;
      if (start >= 2 && input.startsWith('\\u{', start - 2)) return true;
    }
  }
  // Creating <!-- would turn the rest of a script line into a comment.
  if (a === '!' && input[left - 1] === '<' && input.startsWith('--', right)) return true;
  // A decimal integer followed by a dot would absorb the property access.
  if (b === '.' && ID_CODES[l] === 2) {
    let start = left;
    while (start > 0 && (ID_CODES[input.charCodeAt(start - 1)] === 2 || input[start - 1] === '_')) start--;
    return input[start] !== '_' && !isIdPart(input.charCodeAt(start - 1)) && input[start - 1] !== '.';
  }
  if (a === '?' && b === '.') return ID_CODES[input.charCodeAt(right + 1)] !== 2;
  if (a === '.' && ID_CODES[r] === 2) return true;
  // A slash immediately before /* must close a regex, since a division
  // slash there would have started a line comment. Only guard its flags.
  if (a === '/') return isIdStart(r);
  if ((a === '+' || a === '-') && a === b) {
    // An even run is already made up of complete ++ or -- tokens.
    let start = left;
    while (start > 0 && input[start - 1] === a) start--;
    return (left - start) % 2 === 0;
  }
  return JOINED_OPERATORS.has(a + b);
};

// Uncertain comments stay in the input, but a selected one still counts
// for first. Limit look-ahead and block runs to that same selection.
export const emitScanner = (
  input: string,
  ranges: number[],
  options: Pick<StripOptions, 'first' | 'preserveNewlines'>,
  edges: Edges = wholeInput,
) => {
  if (!ranges.length) return input;
  const limit = options.first ? 3 : ranges.length;
  let out = '';
  let last = 0;
  let left = -1;
  let checked = -1; // last block in a run that shares a line with code
  let keepBreak = true;
  for (let k = 0; k < limit; k += 3) {
    const kind = ranges[k];
    if (kind & Kind.Uncertain) continue;
    const start = ranges[k + 1];
    const end = ranges[k + 2];
    const isBlock = !(kind & Kind.Line);
    if (isBlock && options.preserveNewlines !== true && k > checked) {
      const run = blockRun(input, ranges, k, limit, edges);
      if (run.to >= 0) {
        out += input.slice(last, run.from);
        last = run.to;
        left = -1;
        k = run.index;
        continue;
      }
      checked = run.index;
      const after = run.after;
      // A block comment with a line break counts as a line terminator and can
      // end a statement. Keep the first break when code appears on both sides.
      keepBreak = run.from < 0 && after < input.length && !isLineTerminator(input.charCodeAt(after));
    }
    const value = input.slice(start, end);
    if (start > last) left = start - 1;
    out += input.slice(last, start);
    const breaks =
      isBlock && keepBreak && value.match(options.preserveNewlines === true ? LINE_BREAKS_REGEX : FIRST_LINE_BREAK);
    if (breaks) {
      out += breaks.join('');
      left = -1;
      if (options.preserveNewlines !== true) keepBreak = false;
    } else if (isBlock) {
      // Look through adjacent removals in '< /**/ ! /**/ --' before
      // committing to the first gap. Keep the space before the '!'.
      let html = false;
      if (input[left] === '<' && input[end] === '!') {
        let right = end + 1;
        for (let j = k + 3; j < limit && ranges[j + 1] === right && removableBlock(ranges[j]); j += 3) {
          right = ranges[j + 2];
        }
        html = input.startsWith('--', right);
      }
      const hyphen = kind & Kind.JsxTag && input[left] === '-' && isIdPart(input.charCodeAt(end));
      if (html || hyphen || needsSeparator(input, left, end)) {
        out += ' ';
        left = -1;
      }
    }
    last = end;
  }
  return out + input.slice(last);
};
