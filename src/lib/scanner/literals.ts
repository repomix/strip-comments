// Advance the scan through strings, templates and comments.
import { Kind, slashKind } from '../comments.js';
import { Bracket, Char, isLineTerminator, Mode } from './chars.js';
import { expectExpression, pop, push, type State } from './state.js';

// Scans a template literal body from `i` (after the opening backtick or a `}`
// closing an expression). Stops after the closing backtick, or after `${`.
export const templateBody = (s: State) => {
  while (s.i < s.len) {
    const c = s.input.charCodeAt(s.i);
    if (c === Char.Backslash) {
      s.i += 2;
    } else if (c === Char.Backtick) {
      s.i++;
      s.regexAllowed = false;
      s.lastWord = '';
      if (s.frame.kind === Bracket.JsxTagTemplate) {
        // back to the tag that holds the template type
        pop(s);
        s.mode = Mode.JsxTag;
      }
      return;
    } else if (c === Char.Dollar && s.input.charCodeAt(s.i + 1) === Char.BraceOpen) {
      s.i += 2;
      push(s, Bracket.TemplateExpr);
      expectExpression(s);
      return;
    } else {
      s.i++;
    }
  }
};

export const lineComment = (s: State) => {
  let end = s.i + 2;
  while (end < s.len && !isLineTerminator(s.input.charCodeAt(end))) end++;
  s.ranges.push(slashKind(s.input, s.i, false), s.i, end);
  s.i = end;
};

export const blockComment = (s: State) => {
  const close = s.input.indexOf('*/', s.i + 2);
  // A stray opener may be part of a misread literal. Keep the entire tail.
  if (close < 0) {
    s.i = s.len;
    return;
  }
  let kind = slashKind(s.input, s.i, true);
  if (s.mode === Mode.JsxTag && !s.tagAngles) kind |= Kind.JsxTag;
  s.ranges.push(kind, s.i, close + 2);
  s.i = close + 2;
};

export const scanString = (s: State, c: number, wasImporting: boolean) => {
  let j = s.i + 1;
  while (j < s.len) {
    const d = s.input.charCodeAt(j);
    if (d === c) {
      j++;
      break;
    }
    if (d === Char.Backslash) {
      j += s.input.charCodeAt(j + 1) === Char.CarriageReturn && s.input.charCodeAt(j + 2) === Char.LineFeed ? 3 : 2;
      continue;
    }
    if (d === Char.LineFeed || d === Char.CarriageReturn) break; // unterminated: recover at the end of the line
    j++;
  }
  s.i = j;
  // `import "x"` and `from "x"` end a declaration: `import "x"\n/re/`
  s.regexAllowed = wasImporting;
  s.lastWord = '';
};

export const scanTemplate = (s: State) => {
  s.i++;
  templateBody(s);
};

// Return true if the rest of the input must be kept verbatim.
export const scanAnnexBComment = (s: State, c: number) => {
  const start = s.i;
  while (s.i < s.len && !isLineTerminator(s.input.charCodeAt(s.i))) s.i++;
  // After a value, modules can read '<!--' as '< ! --'. If the line
  // could open a multiline literal, JSX element or block comment, the
  // two readings may never synchronize again. Keep the remaining text.
  if (c === Char.LessThan && !s.regexAllowed && s.i < s.len) {
    const tail = s.input.slice(start + 4, s.i);
    const block = tail.lastIndexOf('/*');
    if (
      tail.includes('`') ||
      tail.endsWith('\\') ||
      (s.jsx && tail.includes('<')) ||
      (block >= 0 && tail.indexOf('*/', block + 2) < 0)
    )
      return true;
  }
  return false;
};
