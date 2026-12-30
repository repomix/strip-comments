import type { StripOptions } from '../../../index.js';
import { blankAfter, blankBefore, type Edges, skipBlanks, wholeInput } from '../lines.js';
import {
  BLOCK_OPEN_REGEX,
  Char,
  FIRST_LINE_BREAK,
  ID_CODES,
  isIdPart,
  isIdStart,
  isLineTerminator,
  isSpace,
  LINE_BREAKS_REGEX,
} from './chars.js';
import type { ScanResult } from './scan.js';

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

/**
 * Removes the comments found by `scanComments`, so that:
 * - text after a block comment is kept as is, including its line break;
 * - a multiline block comment counts as a line terminator for semicolon
 *   insertion, so keep its first line break even in the default mode;
 * - `compact` drops the whole lines of a block comment that shares them with
 *   no code, as in other languages. It keeps the first line break inside a
 *   comment only between code on both sides;
 * - `preserveNewlines` keeps the line breaks inside a removed block comment,
 *   as they were (`\r\n` stays `\r\n`);
 * - `keepProtected` keeps `/*!` and `//!` comments, also with `preserveNewlines`;
 * - `first` removes only the first comment that would be removed.
 */

export const emitScanner = (
  input: string,
  { ranges, tagComments, kept, compact }: ScanResult,
  options: StripOptions,
  edges: Edges = wholeInput,
) => {
  const keepProtected = options.safe === true || options.keepProtected === true;
  const removable = (start: number) => {
    if (input[start + 1] !== '*') return options.line && !(keepProtected && input[start + 2] === '!');
    // biome-ignore lint/style/noNonNullAssertion: The scanner recorded a block opening at start.
    return options.block && !(keepProtected && BLOCK_OPEN_REGEX.exec(input.slice(start, start + 4))![1] === '!');
  };
  let out = '';
  let last = 0;
  let removed = false;
  let left = -1;
  let checked = 0; // the end of the last run of blocks that shares a line with code
  let keepBreak = true;
  for (let k = 0; k < ranges.length; k += 2) {
    const start = ranges[k];
    const end = ranges[k + 1];
    const isBlock = input.charCodeAt(start + 1) === Char.Asterisk;
    if (!removable(start)) continue;
    // A vetoed comment of the selected kind still counts as first.
    if (options.first && (removed || (kept && kept.some((p) => p < start && removable(p))))) break;
    if (compact && isBlock && options.preserveNewlines !== true && start >= checked) {
      // Removed blocks with only spaces between them count as one.
      let runEnd = end;
      let next = k + 2;
      while (
        !options.first &&
        skipBlanks(input, runEnd) >= ranges[next] &&
        input[ranges[next] + 1] === '*' &&
        removable(ranges[next])
      ) {
        runEnd = ranges[next + 1];
        next += 2;
      }
      const from = blankBefore(input, start, edges);
      const to = from < 0 ? -1 : blankAfter(input, runEnd, edges);
      if (to >= 0) {
        out += input.slice(last, from);
        last = to;
        left = -1;
        removed = true;
        k = next - 2;
        continue;
      }
      checked = runEnd;
      const after = skipBlanks(input, runEnd);
      keepBreak = from < 0 && after < input.length && !isLineTerminator(input.charCodeAt(after));
    }
    const value = input.slice(start, end);
    if (start > last) left = start - 1;
    out += input.slice(last, start);
    const breaks =
      isBlock && keepBreak && value.match(options.preserveNewlines === true ? LINE_BREAKS_REGEX : FIRST_LINE_BREAK);
    if (breaks) {
      out += breaks.join('');
      left = -1;
      if (compact && options.preserveNewlines !== true) keepBreak = false;
    } else if (isBlock) {
      // Look through adjacent removals in '< /**/ ! /**/ --' before
      // committing to the first gap. Keep the space before the '!'.
      let html = false;
      if (input[left] === '<' && input[end] === '!') {
        let right = end + 1;
        for (let j = k + 2; !options.first && ranges[j] === right && input[right + 1] === '*'; j += 2) {
          if (keepProtected && (BLOCK_OPEN_REGEX.exec(input.slice(right, ranges[j + 1])) as RegExpExecArray)[1] === '!')
            break;
          right = ranges[j + 1];
        }
        html = input.startsWith('--', right);
      }
      const hyphen = tagComments && tagComments.has(start) && input[left] === '-' && isIdPart(input.charCodeAt(end));
      if (html || hyphen || needsSeparator(input, left, end)) {
        out += ' ';
        left = -1;
      }
    }
    removed = true;
    last = end;
  }
  return out + input.slice(last);
};
