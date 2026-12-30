import { skipBlanks } from '../lines.js';
import { skipString, strings } from './strings.js';

const special = /[\n\r"'(){}[\]/\\]/g;
const inExpression = { open: /\/\*/y, line: /\/\/[^\r\n]*/y };
// Code that goes on after a line break, as in `a: 1 +` or `@return`.
const unfinished =
  /(?:[-+*/<>=:!~|]|(?<!\d)%|(?<![\w-])(?:@(?:for|each)\s+(?:\$[\w-]+,\s*)*\$[\w-]+(?:\s+from\s+\S+)?|@[\w-]+|and|or|not|in|from|through|to|if|as|with))$/;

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
 */
export function scanSass(
  input: string,
  offset: number,
  comment: (start: number, end: number, block?: boolean) => void,
) {
  let line = offset;
  let lineEnd = offset; // where the search for code on this line continues
  let code = false; // before `lineEnd` on this line
  let codeEnd = offset; // after the last character of code
  let indent = -1; // of this line, once a comment starts it
  let path = false; // whether this line can hold a path without quotes
  let brackets = 0;
  let close = 0; // search once per closing marker, however many openers there are
  const visit = (end: number) => {
    let i = end;
    while (i > lineEnd && /\s/.test(input[i - 1])) i--;
    if (i > lineEnd) {
      if (!code) path = input.startsWith('@import', skipBlanks(input, lineEnd));
      code = true;
      codeEnd = i;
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
      code = false;
      indent = -1;
      continue;
    }
    if (c === '\\') {
      pos += input[pos + 1] === '\n' || input[pos + 1] === '\r' ? 1 : 2;
      continue;
    }
    const block = input[pos + 1] === '*';
    if (c === '/' && (block || input[pos + 1] === '/')) {
      visit(pos);
      let end = block ? -1 : lineEndAt(input, pos, input.length);
      if (block) {
        if (close >= 0 && close < pos + 2) close = input.indexOf('*/', pos + 2);
        // `@import dir/*` is no comment.
        if (close >= 0 && !(path && /[^\s"'),]/.test(input[pos - 1]))) end = close + 2;
      }
      if (!code && !brackets && input[codeEnd - 1] !== ',') {
        if (indent < 0) indent = skipBlanks(input, line) - line;
        const own = ownEnd(input, pos, indent, block && end >= 0 ? end : input.length);
        // In an expression the comment ends elsewhere. Leave what either reading takes.
        if (end >= 0 && own !== end && unfinished.test(input.slice(Math.max(offset, codeEnd - 40), codeEnd))) {
          pos = Math.max(own, end);
          visit(pos);
          continue;
        }
        end = own;
      }
      if (end < 0) {
        pos += 2;
        continue;
      }
      comment(pos, end, block);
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
}
