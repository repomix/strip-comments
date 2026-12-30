import type { StripOptions } from '../../../index.js';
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

// Punctuation next to a line break that shows it cannot end a statement.
const OPEN_BEFORE = '(,=:[&|;{*%~^<';
const OPEN_AFTER = /\s*(?:[)\]},;:?]|\.(?!\d))/y;
// In a script, `-->` is a comment only at the start of a line.
const HTML_CLOSE = /\s*-->/y;

// Whether a line break in place of the comment could end a statement. Only
// spaces since the last removal leave the answer to the code before them.
const breakMatters = (input: string, last: number, start: number, end: number, before: boolean) => {
  let k = start - 1;
  while (k >= last && (input[k] === ' ' || input[k] === '\t')) k--;
  if (k >= last && isLineTerminator(input.charCodeAt(k))) return false;
  HTML_CLOSE.lastIndex = end;
  if (HTML_CLOSE.test(input)) return true;
  if (k < last ? !before : OPEN_BEFORE.includes(input[k])) return false;
  OPEN_AFTER.lastIndex = end;
  return !OPEN_AFTER.test(input);
};

/**
 * Removes the comments found by `scanComments`, so that:
 * - text after a block comment is kept as is, including its line break;
 * - a multiline block comment counts as a line terminator for semicolon
 *   insertion, so keep its first line break even in the default mode;
 * - `compact` drops the line breaks inside a block comment and one `\n` right
 *   after it, as 2.x did for `javascript`. Where one could end a statement it
 *   keeps one. A `\r`, `\r\n`, U+2028 or U+2029 after the comment always stays;
 * - `preserveNewlines` keeps the line breaks inside a removed block comment,
 *   as they were (`\r\n` stays `\r\n`);
 * - `keepProtected` keeps `/*!` and `//!` comments, also with `preserveNewlines`;
 * - `first` removes only the first comment that would be removed.
 */

export const compileScanner = (
  input: string,
  { ranges, tagComments, kept, compact }: ScanResult,
  options: StripOptions = {},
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
  let matters = false;
  for (let k = 0; k < ranges.length; k += 2) {
    const start = ranges[k];
    let end = ranges[k + 1];
    const isBlock = input.charCodeAt(start + 1) === Char.Asterisk;
    if (!removable(start)) continue;
    // A veto must not promote a later comment to first, even when the
    // caller chooses which kinds to remove after parsing.
    if (options.first && (removed || (kept && kept.some((p) => p < start && removable(p))))) break;
    const value = input.slice(start, end);
    if (start > last) left = start - 1;
    out += input.slice(last, start);
    let keepBreak = true;
    if (compact && isBlock && options.preserveNewlines !== true) {
      matters = breakMatters(input, last, start, end, matters);
      keepBreak = matters && !isLineTerminator(input.charCodeAt(end));
      if (!matters && input[end] === '\n') end++;
    }
    const breaks =
      isBlock && keepBreak && value.match(options.preserveNewlines === true ? LINE_BREAKS_REGEX : FIRST_LINE_BREAK);
    if (breaks) {
      out += breaks.join('');
      left = -1;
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
