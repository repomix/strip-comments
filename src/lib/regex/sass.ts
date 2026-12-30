import { skipString, strings } from './strings.js';

const special = /[\n\r"'(){}[\]/\\]/g;
const inExpression = { open: /\/\*/y, line: /\/\/[^\r\n]*/y };
const blank = (c: string) => c === ' ' || c === '\t';

// The end of the last line below `pos` that is indented deeper than `indent`.
function indentedEnd(input: string, pos: number, indent: number) {
  let end = -1;
  for (let line = pos; line <= input.length; ) {
    let i = line;
    if (end >= 0) while (blank(input[i])) i++;
    let stop = i;
    while (stop < input.length && input[stop] !== '\n' && input[stop] !== '\r') stop++;
    if (end < 0 || (stop > i && i - line > indent)) end = stop;
    else if (stop > i) break;
    line = stop + 1;
  }
  return end;
}

/**
 * Finds the comments of the indented syntax. A comment that starts a line takes
 * the deeper lines below it, and a block comment ends at its closing marker or
 * with those lines. After code, `//` ends with its line and a block comment has
 * to be closed, since `@import dir/*` is no comment.
 */
export function scanSass(
  input: string,
  offset: number,
  comment: (start: number, end: number, block?: boolean) => void,
) {
  let line = offset;
  let lineEnd = offset; // where the search for code on this line continues
  let code = false; // before `lineEnd` on this line
  let brackets = 0;
  let last = ''; // the last character of code
  // Search once per line and once per closing marker, however many openers there are.
  let measured = -1;
  let indented = 0;
  let close = 0;
  const visit = (end: number) => {
    let i = end - 1;
    while (i >= lineEnd && /\s/.test(input[i])) i--;
    if (i >= lineEnd) {
      code = true;
      last = input[i];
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
      continue;
    }
    if (c === '\\') {
      pos += input[pos + 1] === '\n' || input[pos + 1] === '\r' ? 1 : 2;
      continue;
    }
    const block = input[pos + 1] === '*';
    if (c === '/' && (block || input[pos + 1] === '/')) {
      visit(pos);
      const ownLine = !code && !brackets && last !== ',';
      if ((ownLine || block) && measured !== line) {
        let indent = line;
        while (blank(input[indent])) indent++;
        indented = indentedEnd(input, pos, indent - line);
        measured = line;
      }
      let end = indented;
      if (block) {
        if (close >= 0 && close < pos + 2) close = input.indexOf('*/', pos + 2);
        if (close >= 0 && close + 2 <= indented) end = close + 2;
        else if (!ownLine) end = -1;
      } else if (!ownLine) {
        end = pos;
        while (end < input.length && input[end] !== '\n' && input[end] !== '\r') end++;
      }
      if (end < 0) {
        pos += 2;
        continue;
      }
      comment(pos, end, block);
      const lines = input.slice(pos, end);
      const lineBreak = Math.max(lines.lastIndexOf('\n'), lines.lastIndexOf('\r'));
      if (lineBreak >= 0) line = pos + lineBreak + 1;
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
