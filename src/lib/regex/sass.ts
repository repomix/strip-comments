import { type Scan, slashKind } from '../comments.js';
import { blankAfter, skipBlanks, wholeInput } from '../lines.js';
import { skipString, strings } from './strings.js';
import { lineComment } from './url.js';

const special = /[\n\r"'(){}[\]/\\:]/g;
const inExpression = { open: /\/\*/y, line: /\/\/[^\r\n]*/y };
// The end of code that goes on after a line break, as in `a: 1 +`.
const unfinished = /(?:[-+*/%<>=:!~|,]|(?<![\w-])(?:and|or|not))$/i;

function lineEndAt(input: string, pos: number, limit: number) {
  while (pos < limit && input[pos] !== '\n' && input[pos] !== '\r') pos++;
  return pos;
}

// The end of a comment that starts a line, at most `limit`. It takes the deeper
// lines below it, and a bare opener also takes the next line of any indentation.
function ownEnd(input: string, pos: number, indent: number, limit: number) {
  let end = lineEndAt(input, pos, limit);
  let any = input[pos + 1] === '*' && skipBlanks(input, pos + 2) === end;
  for (let line = end + 1; line < limit; ) {
    const start = skipBlanks(input, line);
    const stop = lineEndAt(input, start, limit);
    if (stop > start) {
      if (!any && start - line <= indent) break;
      any = false;
      end = stop;
    }
    line = stop + 1;
  }
  return end;
}

/**
 * Finds the comments of the indented syntax. A comment that starts a line ends
 * with the deeper lines below it or at its closing marker. After code, `//` ends
 * with its line and a block comment at its closing marker, or is no comment.
 * What could be read in two ways stays, up to the later end.
 */
export const scanSass: Scan = (input, offset, found) => {
  let line = offset;
  let lineEnd = offset; // where the search for code on this line continues
  let head = -1; // the first code or comment on this line
  let codeEnd = offset; // after the last character of code
  let rule = false; // whether an at-rule above can go on
  let brackets = 0;
  let close = 0; // search once per closing marker, however many openers there are
  const visit = (end: number) => {
    const text = input.slice(lineEnd, end).trimEnd();
    if (text) {
      if (head < 0) head = lineEnd + text.search(/\S/);
      rule ||= input[head] === '@';
      codeEnd = lineEnd + text.length;
    }
    lineEnd = end;
  };
  for (let pos = offset; pos < input.length; ) {
    special.lastIndex = pos;
    if (!special.test(input)) return;
    pos = special.lastIndex - 1;
    const c = input[pos];
    if (c === '\n' || c === '\r') {
      visit(pos);
      line = lineEnd = ++pos;
      head = -1;
      continue;
    }
    if (c === '\\') {
      pos += input[pos + 1] === '\n' || input[pos + 1] === '\r' ? 1 : 2;
      continue;
    }
    if (c === ':') {
      visit(++pos);
      // A declaration or a selector is a new statement.
      if (!brackets && input[head] !== '@') rule = false;
      continue;
    }
    const block = input[pos + 1] === '*';
    if (c === '/' && (block || input[pos + 1] === '/')) {
      visit(pos);
      if (block && close >= 0 && close < pos + 2) close = input.indexOf('*/', pos + 2);
      const closed = block && close >= 0;
      let end = closed ? close + 2 : lineEndAt(input, pos, input.length);
      let stays: boolean;
      const first = head < 0 && !brackets;
      if (head < 0) head = pos;
      if (first) {
        const own = ownEnd(input, pos, skipBlanks(input, line) - line, closed ? end : input.length);
        stays = own !== end && (rule || unfinished.test(input.slice(Math.max(offset, codeEnd - 4), codeEnd)));
        end = stays ? Math.max(own, end) : own;
        // Without this comment, the next one would start the line.
        stays ||= input[skipBlanks(input, end)] === '/';
      } else {
        // The path in `@import dir/*` has no quotes.
        stays = block && (!closed || input.startsWith('@import', head));
        // Without this comment, code after its line break would start a line.
        if (block && lineEndAt(input, pos, end) < end) stays ||= blankAfter(input, end, wholeInput) < 0;
      }
      if (first || block) {
        if (!stays) found.push(slashKind(input, pos, block), pos, end);
      } else lineComment(input, pos, end, strings.sass, found);
      pos = lineEnd = end;
      continue;
    }
    const end = skipString(input, pos, strings.sass, inExpression);
    if (end > pos) pos = end;
    else {
      if (c === '(' || c === '[' || c === '{') brackets++;
      else if (brackets && (c === ')' || c === ']' || c === '}')) brackets--;
      pos++;
    }
  }
};
