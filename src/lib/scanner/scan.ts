// Scan for comment ranges and filter ambiguous matches.
import type { StripOptions } from '../../../index.js';
import { lastMarker } from '../search.js';
import { scanGreaterThan, scanLessThan } from './angles.js';
import { closeBrace, closeBracket, closeParen, openBrace, openBracket, openParen } from './brackets.js';
import { Char, isIdStart, isLineTerminator, isSpace, isUnicodeSpace, Mode } from './chars.js';
import { filterComments } from './filter.js';
import { endConciseArrow } from './functions.js';
import { scanJsxChildren, scanJsxTag } from './jsx.js';
import { scanAnnexBComment, scanString, scanTemplate } from './literals.js';
import { prevToken } from './lookahead.js';
import {
  scanAsterisk,
  scanColon,
  scanCommaOrEquals,
  scanDot,
  scanExclamation,
  scanOperator,
  scanPlusOrMinus,
  scanQuestion,
  scanSemicolon,
} from './punctuation.js';
import { skim } from './skim.js';
import { scanSlash } from './slash.js';
import { State } from './state.js';
import type { ScanMetadata } from './types.js';
import { endTypeBeforePunctuation } from './typescript.js';
import { scanNumber, scanPrivateName, scanWord } from './words.js';

export interface ScanResult extends ScanMetadata {
  ranges: number[];
  compact?: boolean;
}

// The language names the scanner reads, with their default for the jsx option.
export const jsxByName: ReadonlyMap<string, boolean> = new Map([
  ['js-scanner', true],
  ['javascript', true],
  ['js', true],
  ['jsx', true],
  ['tsx', true],
  ['ts', false],
  ['typescript', false],
]);

/**
 * Returns the comment ranges in `input` as a flat array:
 * `[start, end, start, end, ...]`, with `end` exclusive.
 *
 * @param {String} input
 * @param {Boolean} jsx Recognize JSX. Turn this off for `.ts` sources, where
 *   `<T>value` is a type assertion.
 * @param {Boolean} typescript Apply TypeScript-only readings, such as `f<T> / x`
 *   being type arguments and a division. Defaults to `!jsx`.
 * @return {Number[]}
 */
export const scanComments = (input: string, jsx = true, typescript = !jsx, metadata?: ScanMetadata) =>
  scan(input, jsx, typescript, metadata, true);

export const scanFull = (input: string, jsx = true, typescript = !jsx, metadata?: ScanMetadata) =>
  scan(input, jsx, typescript, metadata, false);

const scan = (input: string, jsx: boolean, typescript: boolean, metadata: ScanMetadata | undefined, fast: boolean) => {
  const len = input.length;
  let i = 0;
  // A hashbang line is not a comment.
  if (input.charCodeAt(0) === Char.Hash && input.charCodeAt(1) === Char.Exclamation) {
    i = 2;
    while (i < len && !isLineTerminator(input.charCodeAt(i))) i++;
    if (i >= len) return [];
  }

  // Ranges are appended in order. Later tokens cannot add a comment or affect an earlier range.
  const last = lastMarker(input, ['//', '/*']);
  if (fast) {
    const ranges = i > last ? [] : skim(input, jsx, typescript, last, i);
    if (ranges) {
      if (metadata?.captureCandidates) metadata.candidates = ranges.slice();
      return ranges;
    }
  }
  const s = new State(input, len, jsx, typescript, i, metadata);
  while (s.i <= last) {
    const c = input.charCodeAt(s.i);

    if (s.mode === Mode.JsxChildren) {
      scanJsxChildren(s, c);
      continue;
    }

    if (s.mode === Mode.JsxTag) {
      scanJsxTag(s, c);
      continue;
    }

    // JavaScript / TypeScript
    // Unicode spaces such as U+00A0 are whitespace too
    if (isSpace(c) || (c >= Char.NoBreakSpace && isUnicodeSpace(c))) {
      let k = s.i + 1;
      while (input.charCodeAt(k) === Char.Space) k++;
      s.i = k;
      continue;
    }

    // Annex B line comments are kept verbatim, including any apparent
    // comment markers in their text. '-->' requires a line boundary.
    if (
      (c === Char.LessThan && s.input.startsWith('<!--', s.i)) ||
      (c === Char.Minus && s.input.startsWith('-->', s.i) && (prevToken(s, s.i) < s.codeStart || s.prevNewline))
    ) {
      const stopScan = scanAnnexBComment(s, c);
      if (stopScan) break;
      continue;
    }

    endConciseArrow(s, c);
    if (isIdStart(c) || (c === Char.Backslash && s.input.charCodeAt(s.i + 1) === Char.LowerU)) {
      scanWord(s, c);
      continue;
    }

    if (c >= Char.Digit0 && c <= Char.Digit9) {
      scanNumber(s);
      continue;
    }

    endTypeBeforePunctuation(s, c);
    scanSymbol(s, c);
  }

  return filterComments(s.input, s.ranges, s.slashes, s.jsx, s.metadata);
};

export const scannerRanges = (input: string, options: StripOptions) => {
  const name = (options.language || 'javascript').toLowerCase();
  // Only js-scanner defaults to plain JavaScript and keeps every line break
  // next to a removed comment. The other names serve both languages, as in 2.x.
  const strict = name === 'js-scanner';
  const jsx = options.jsx === undefined ? jsxByName.get(name) !== false : options.jsx !== false;
  const result = { compact: !strict } as ScanResult;
  result.ranges = scanComments(
    input,
    jsx,
    options.typescript === undefined ? !strict || !jsx : options.typescript === true,
    result,
  );
  return result;
};

const scanSymbol = (s: State, c: number) => {
  const wasDot: boolean = s.afterDot;
  s.afterDot = false;
  const wasDeclaring = s.declaring;
  const wasImporting = s.importing;
  const wasBinding = s.binding;
  const wasComma: boolean = s.afterComma;
  s.declaring = false;
  s.importing = false;
  s.binding = false;
  s.afterComma = false;

  switch (c) {
    case Char.Slash:
      return scanSlash(s, wasDot, wasDeclaring, wasImporting, wasBinding, wasComma);
    case Char.DoubleQuote:
    case Char.SingleQuote:
      return scanString(s, c, wasImporting);
    case Char.Backtick:
      return scanTemplate(s);
    case Char.Asterisk: // generator method: *name()
      return scanAsterisk(s);
    case Char.BraceOpen:
      return openBrace(s);
    case Char.BraceClose:
      return closeBrace(s);
    case Char.ParenOpen:
      return openParen(s);
    case Char.ParenClose:
      return closeParen(s);
    case Char.BracketOpen:
      return openBracket(s);
    case Char.BracketClose:
      return closeBracket(s);
    case Char.Dot:
      return scanDot(s);
    case Char.Plus:
    case Char.Minus:
      return scanPlusOrMinus(s, c);
    case Char.Exclamation:
      return scanExclamation(s, wasBinding);
    case Char.Hash:
      return scanPrivateName(s);
    case Char.GreaterThan:
      return scanGreaterThan(s);
    case Char.LessThan:
      return scanLessThan(s);
    case Char.Question:
      return scanQuestion(s);
    case Char.Colon:
      return scanColon(s, wasBinding);
    case Char.Semicolon:
      return scanSemicolon(s);
    case Char.Comma:
    case Char.Equals:
      return scanCommaOrEquals(s, c);
    default:
      return scanOperator(s);
  }
};
