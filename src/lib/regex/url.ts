import { Kind, mark } from './comments.js';
import { type Strings, skipString } from './strings.js';

const reach = 1000;
const scheme = /(?<=[a-z][\d+.-]*:)/iy;
// The name of a custom property where a declaration can start, up to the colon of the scheme.
const property = /(?:[\n\r;{}]|\*\/)[ \t]*--(?:[\w\u0080-\uffff-]|\\.|[#@]\{[^\n\r{}]*\})*[ \t]*:[^\n\r;{}]*:$/;
const urlEnd = /[\s;"'`)\]}]|\/\*/g;
const special = /["'`(\\]|\/[/*]/g;
const comments = { open: /\/\*/y, line: /\/\/[^\r\n]*/y };

// All three style languages protect //!, /*! and /**!.
export function slashKind(input: string, pos: number, block: boolean) {
  if (!block) return mark(Kind.Line, input[pos + 2]);
  return mark(Kind.Block, input[pos + 2] === '*' ? input[pos + 3] : input[pos + 2]);
}

function isUrl(input: string, pos: number) {
  scheme.lastIndex = pos;
  if (!scheme.test(input)) return false;
  // A longer look back would take quadratic time on many URLs in one line.
  return property.test(pos < reach ? `\n${input.slice(0, pos)}` : input.slice(pos - reach, pos));
}

/**
 * Reports comments from `pos`, where `//` starts a line comment that ends
 * at `end`. A URL in the value of a custom property is no comment: `--x: https://a.b`.
 * What opens after the URL and does not close on this line stays, so the next line
 * reads the same as after a comment.
 */
export function lineComment(input: string, pos: number, end: number, strings: Strings, found: number[]) {
  // Nothing after the line can change the outcome, or many lines would take quadratic time.
  const text = input.slice(0, end);
  for (let i = pos; i < end; ) {
    if (text.startsWith('//', i)) {
      if (!isUrl(text, i)) {
        found.push(slashKind(text, i, false), i, end);
        return;
      }
      urlEnd.lastIndex = i;
      i = urlEnd.exec(text)?.index ?? end;
    } else if (text.startsWith('/*', i)) {
      const close = text.indexOf('*/', i + 2) + 2;
      if (close < 2) return;
      found.push(slashKind(text, i, true), i, close);
      i = close;
    } else i = text[i] === '\\' ? i + 2 : Math.max(i + 1, skipString(text, i, strings, comments));
    special.lastIndex = i;
    const next = special.exec(text);
    if (!next) return;
    i = next.index;
  }
}
