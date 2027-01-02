import { lastMarker } from '../search.js';
import { scanGreaterThan, scanLessThan } from './angles.js';
import { closeBrace, closeBracket, closeParen, openBrace, openBracket, openParen } from './brackets.js';
import { Char, isIdStart, isLineTerminator, isSpace, isUnicodeSpace, Mode } from './chars.js';
import { markUncertain } from './filter.js';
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
import { endTypeBeforePunctuation } from './typescript.js';
import { scanNumber, scanPrivateName, scanWord } from './words.js';

// The language names the scanner reads, with their default for the jsx option.
export const jsxByName: ReadonlyMap<string, boolean> = new Map([
  ['javascript', true],
  ['js', true],
  ['jsx', true],
  ['tsx', true],
  ['ts', false],
  ['typescript', false],
]);

// Both paths return [kind, start, end] triples, including uncertain comments.
// Turn off jsx for .ts files, where `<T>value` is a type assertion.
// With typescript enabled, `f<T> / x` reads as type arguments followed by division.
export const scanComments = (input: string, jsx = true, typescript = !jsx) => scan(input, jsx, typescript, true);

export const scanFull = (input: string, jsx = true, typescript = !jsx) => scan(input, jsx, typescript, false);

const scan = (input: string, jsx: boolean, typescript: boolean, fast: boolean) => {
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
    if (ranges) return ranges;
  }
  const s = new State(input, len, jsx, typescript, i);
  scanTokens(s, last);
  markUncertain(s.input, s.ranges, s.slashes, s.jsx);
  return s.ranges;
};

// Only failed regex searches are reusable across expressions in one input.
export function expressionReader(input: string) {
  let regexDead: Uint8Array | null = null;
  return (start: number) => {
    const s = new State(input, input.length, false, true, start, true);
    s.regexDead = regexDead;
    scanTokens(s, input.length - 1);
    regexDead = s.regexDead;
    return Math.min(s.i + 1, input.length);
  };
}

function scanTokens(s: State, last: number) {
  const { input } = s;
  while (s.i <= last) {
    const c = input.charCodeAt(s.i);
    if (s.expression && c === Char.BraceClose && !s.depth) return;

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
}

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
