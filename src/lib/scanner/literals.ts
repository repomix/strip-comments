// Advance the scan through templates and comments.
import { Bracket, Char, isLineTerminator, Mode } from './chars';
import { push, type State, top } from './state';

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
      if (top(s) === Bracket.JsxTagTemplate) {
        // back to the tag that holds the template type
        s.stack.pop();
        s.mode = Mode.JsxTag;
      }
      return;
    } else if (c === Char.Dollar && s.input.charCodeAt(s.i + 1) === Char.BraceOpen) {
      s.i += 2;
      push(s, Bracket.TemplateExpr);
      s.regexAllowed = true;
      s.lastWord = '';
      return;
    } else {
      s.i++;
    }
  }
};

export const lineComment = (s: State) => {
  let end = s.i + 2;
  while (end < s.len && !isLineTerminator(s.input.charCodeAt(end))) end++;
  s.ranges.push(s.i, end);
  s.i = end;
};

export const blockComment = (s: State) => {
  const close = s.input.indexOf('*/', s.i + 2);
  // A stray opener may be part of a misread literal. Keep the entire tail.
  if (close < 0) {
    s.i = s.len;
    return;
  }
  if (s.metadata && s.mode === Mode.JsxTag && !s.tagAngles) {
    if (!s.metadata.tagComments) s.metadata.tagComments = new Set();
    s.metadata.tagComments.add(s.i);
  }
  s.ranges.push(s.i, close + 2);
  s.i = close + 2;
};
