import { Kind } from '../comments.js';
import { emit, layout } from './emit.js';
import { actionEnd } from './templates.js';

const pairs: Record<string, string> = { '(': ')', '[': ']', '{': '}', '<': '>' };
const oracle = /(?<=(?<![\w$\x80-\uffff])N?Q)'(\S)/iy;
const escapedString = /(?<=(?<![\w$\x80-\uffff])E)'/iy;
const body = /(?<=(?<![\w$\x80-\uffff])(do(?:\s+language\s+plpgsql)?|(?:language\s+(?:sql|plpgsql)\s+)?as)\s*)\$/iy;
const language = /\s*language\s+([\w"]+)/iy;
const endOfStatement = /\s*(?:;|$)/y;

function sqlBody(input: string, start: number, end: number) {
  body.lastIndex = start;
  const prefix = body.exec(input);
  if (!prefix) return false;
  language.lastIndex = end;
  const suffix = language.exec(input);
  // DO defaults to PL/pgSQL. A function might instead contain Perl,
  // Python or another language with different strings and comments.
  if (suffix) return /^(?:sql|plpgsql)$/i.test(suffix[1]);
  endOfStatement.lastIndex = end;
  return !/^as$/i.test(prefix[1]) && endOfStatement.test(input);
}

function quoted(input: string, start: number) {
  const quote = input[start];
  // BigQuery triples can contain a lone quote. A different dialect may
  // see a doubled quote and close the string much earlier.
  if (input[start + 1] === quote && input[start + 2] === quote) return input.length;
  if (quote === "'" && /[qQ]/.test(input[start - 1])) {
    oracle.lastIndex = start;
    const match = oracle.exec(input);
    if (match) {
      const close = `${pairs[match[1]] || match[1]}'`;
      const end = input.indexOf(close, oracle.lastIndex);
      return end < 0 ? input.length : end + close.length;
    }
  }
  let i = input.indexOf(quote, start + 1);
  while (i >= 0) {
    if (input[i - 1] === '\\') {
      let from = i - 1;
      while (input[from - 1] === '\\') from--;
      if ((i - from) % 2) {
        // In standard SQL the quote ends the value. In MySQL it may
        // be literal. E'...' explicitly selects backslash escapes.
        escapedString.lastIndex = start;
        if (!escapedString.test(input)) return input.length;
        i = input.indexOf(quote, i + 1);
        continue;
      }
    }
    if (input[i + 1] !== quote) return i + 1;
    i = input.indexOf(quote, i + 2);
  }
  return input.length;
}

// Keep client commands, stage paths and templates out of the SQL token stream.
const punctuation =
  /--.*|\/\*|['"`[]|\{[{%#]|\$(?<![\w$\x80-\uffff]\$)(?:[a-zA-Z_\x80-\uffff][\w\x80-\uffff]*)?\$|:\/\/|@[\w%.~]+(?:\/[\w%.~-]+)*\/\*|[#\\!]/g;
const clientWords = /\b(?:spool|host|stdin)\b/i;
const withCommands = new RegExp(`${punctuation.source}|${clientWords.source}`, 'gi');
const command = /(?:#|(?<=^[ \t]*)(?:\\(?:\w+|!)|spool\b|host\b|!)).*/imy;
const stdin = /\bstdin\b/iy;
const from = /(?<=\bfrom\s+)stdin/iy;
const terminator = /^\\\.$/gm;
const subtraction = /(?<=[^ \t\r\n;][ \t]*)--(?=[^\s+])/y;
const blockEdge = /\*\/|\/\*|\{[{%#]/g;

function scan(input: string, offset: number, found: number[], limit: number) {
  // Avoid looking for words between every pair of quotes in large dumps.
  const special = clientWords.test(input.slice(offset, limit)) ? withCommands : punctuation;
  let lastClose: number | undefined;
  special.lastIndex = offset;
  while (special.lastIndex < limit) {
    const match = special.exec(input);
    if (!match) return;
    const start = match.index;
    const token = match[0];
    const end = special.lastIndex;
    if (token.startsWith('--')) {
      // MySQL can read an inline 2--1 as subtraction. Removing a
      // quoted block before it must not expose the rest as a comment.
      subtraction.lastIndex = start;
      if (subtraction.test(input) || /^--\+?\d/.test(token)) return;
      found.push(Kind.Line, start, end);
    } else if (token === '/*') {
      // The first */ can expose code in one dialect and still be inside
      // a comment in another. Don't guess where scanning can safely resume.
      blockEdge.lastIndex = end;
      if (blockEdge.exec(input)?.[0] !== '*/') return;
      special.lastIndex = blockEdge.lastIndex;
      if (!/[!+]/.test(input[end]) && !input.startsWith('M!', end)) found.push(Kind.Block, start, special.lastIndex);
    } else if (token === '[') {
      let i = input.indexOf(']', end);
      while (i !== -1 && input[i + 1] === ']') i = input.indexOf(']', i + 2);
      // In a subscript or array, a ']' can itself be quoted. Don't
      // resume after a possible identifier in the middle of a value.
      if (i < 0) return;
      const name = input.slice(end, i);
      if (/['"`$]|--/.test(name)) return;
      if (name.includes('/*')) {
        lastClose ??= input.slice(offset).lastIndexOf('*/');
        if (lastClose > i - offset) return;
      }
      special.lastIndex = i + 1;
    } else if (token[0] === '$') {
      const close = input.indexOf(token, end);
      if (close < 0) return;
      // DO and function bodies contain SQL. Limit even an unterminated
      // comment to that body. Other dollar quotes are literal values.
      if (!offset && sqlBody(input, start, close + token.length)) scan(input.slice(0, close), end, found, close);
      special.lastIndex = close + token.length;
    } else if (token[0] === '@' || token === '://') {
      // A client path like file://dir/* or @stage/dir/* could otherwise
      // consume a statement as far as a literal '*/' on a later line.
      return;
    } else if (token[0] === '{') {
      const close = token[1] === '{' ? '}}' : `${token[1]}}`;
      const at = actionEnd(input, end, close);
      if (at < 0) return;
      special.lastIndex = at + 2;
    } else if (token === "'" || token === '"' || token === '`') {
      special.lastIndex = quoted(input, start);
    } else {
      command.lastIndex = stdin.lastIndex = from.lastIndex = start;
      const row = command.exec(input);
      if (stdin.test(input) || (row && /^\\copy\b.*\bstdin\b/i.test(row[0]))) {
        // COPY and \copy can have comments before STDIN. The following
        // rows are data, even when one looks exactly like a comment.
        if (!row && !from.test(input)) return;
        terminator.lastIndex = end;
        if (!terminator.test(input)) return;
        special.lastIndex = terminator.lastIndex;
      } else if (row) {
        // HOST can be a column, # an operator. A quote on that line
        // could open a multiline SQL value rather than belong to a command.
        if (!row[0].startsWith('\\') && (/['"`$[]/.test(row[0]) || (token !== '!' && row[0].includes('/*')))) return;
        special.lastIndex = command.lastIndex;
      }
    }
  }
}

// Removing the last opener can switch back to the original -- reader.
// Never expose data on a second pass, as in /**/[a--b]. Only check
// inputs that still have markers outside the ranges we just found.
function retainedMarker(input: string, ranges: number[]) {
  let last = 0;
  for (let i = 0; i < ranges.length; i += 3) {
    const gap = input.slice(last, ranges[i + 1]);
    if (gap.includes('--') || gap.includes('/*')) return true;
    last = ranges[i + 2];
  }
  return input.includes('--', last) || input.includes('/*', last);
}

export function scanSql(input: string, limit: number, read: (text: string) => number[]) {
  const found: number[] = [];
  scan(input, 0, found, limit);
  if (found.length && retainedMarker(input, found)) {
    for (const preserveNewlines of [false, true]) {
      const rest = emit(input, found, { separateTokens: true }, layout({ preserveNewlines }));
      if (rest.includes('/*')) {
        const next: number[] = [];
        scan(rest, 0, next, rest.length);
        if (next.length) return [];
      } else if (read(rest).length) return [];
    }
  }
  return found;
}
