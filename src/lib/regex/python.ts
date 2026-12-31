import { hashbangEnd, Kind } from '../comments.js';
import { Char } from '../scanner/chars.js';
import type { Profile } from './profile.js';
import { skipString, strings } from './strings.js';

const afterDocstring = /[ \t]*(?:[;#\r\n]|$)/y;
// In Python a hash often belongs to a format specifier such as {addr:#x}.
const inExpression = {};

export function tokenizePython(input: string, profile: Profile, end: number): number[] {
  const found: number[] = [];
  const { next } = profile.text;
  const { line, open } = profile;
  let pos = hashbangEnd(input);
  let brackets = 0;
  let continued = false;
  let atLineStart = true;
  while (pos < end) {
    next.lastIndex = pos;
    if (!next.test(input) || next.lastIndex > end) break;
    const from = pos;
    pos = next.lastIndex;
    const start = pos - 1;
    const c = input.charCodeAt(start);
    if (c === Char.LineFeed) {
      atLineStart = !continued;
      continued = false;
    } else if (c === Char.Hash && line) {
      if (atLineStart && start > from && /\S/.test(input.slice(from, start))) atLineStart = false;
      line.lastIndex = start;
      if (line.test(input)) {
        pos = line.lastIndex;
        found.push(Kind.Line, start, pos);
      }
    } else if (c === Char.DoubleQuote || c === Char.SingleQuote) {
      pos = skipString(input, start, strings.python, inExpression);
      // Only remove standalone triple-quoted statements. Keep arguments,
      // operands and literals with a prefix such as rb or f.
      if (atLineStart && !brackets && open) {
        open.lastIndex = start;
        afterDocstring.lastIndex = pos;
        if (open.test(input) && afterDocstring.test(input) && !/\S/.test(input.slice(from, start))) {
          found.push(Kind.Block, start, pos);
          if (pos >= end) break;
          // A bare CR does not reset the line. Keep the state of the
          // last line inside the block, ignoring the closing delimiter.
          const body = input.slice(start + 3, pos - 3);
          atLineStart = !/\S/.test(body.slice(body.lastIndexOf('\n') + 1));
          continue;
        }
      }
      atLineStart = false;
    } else {
      // Brackets in strings and comments never reach this branch.
      if (c === Char.Backslash) {
        if (input[pos] === '\n' || input[pos] === '\r') continued = true;
        else pos++;
      } else if (c === Char.ParenOpen || c === Char.BracketOpen || c === Char.BraceOpen) brackets++;
      else if (brackets > 0) brackets--;
      atLineStart = false;
    }
  }
  return found;
}
