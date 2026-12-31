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

type Reading = { brackets?: boolean; nested?: boolean; mysql?: boolean; escapes?: boolean };
type Span = { start: number; end: number; remove: boolean; nested?: boolean };

function quoted(input: string, start: number, mode: Reading) {
  const quote = input[start];
  // Triple-quoted values can contain lone quotes in BigQuery.
  if (input[start + 1] === quote && input[start + 2] === quote) return input.length;
  oracle.lastIndex = escapedString.lastIndex = start;
  const match = quote === "'" && oracle.exec(input);
  if (match) {
    const end = input.indexOf(`${pairs[match[1]] || match[1]}'`, oracle.lastIndex);
    return end < 0 ? input.length : end + 2;
  }
  const escapes = mode.escapes || escapedString.test(input);
  for (let i = start + 1; i < input.length; i++) {
    if (escapes && input[i] === '\\') i++;
    else if (input[i] === quote) {
      if (input[i + 1] !== quote) return i + 1;
      i++;
    }
  }
  return input.length;
}

const special =
  /--|\/\*|['"`[]|\{[{%#]|\$(?<![\w$\x80-\uffff]\$)(?:[a-z_\x80-\uffff][\w\x80-\uffff]*)?\$|\.check[ \t]+<<|:\/\/|@[^@\s;]*\/\*|[#\\!]|\b(?:spool|host|stdin)\b/gi;
const command = /(?<=^[ \t]*)(?:\\(?:\w+|!)|spool\b|host\b|!).*/imy;
const stdin = /\bstdin\b/iy;
const fromStdin = /(?<=\bfrom\s+)stdin/iy;
const delimiter = /(?<=^[ \t]*delimiter[ \t]+)\$\$/imy;
const terminator = /^\\\.$/gm;
const line = /.*/y;
const edge = /\*\/|\/\*|\{[{%#]/g;

function scan(input: string, offset: number, limit: number, mode: Reading, spans: Span[]) {
  special.lastIndex = offset;
  while (special.lastIndex < limit) {
    const match = special.exec(input);
    if (!match || match.index >= limit) return;
    const start = match.index;
    const token = match[0];
    const end = special.lastIndex;
    // These markers only bound the search for blocks. The table owns lines.
    if (token === '--' || (token === '#' && mode.mysql)) {
      if (token === '--' && mode.mysql && /\S/.test(input[end])) continue;
      line.lastIndex = end;
      line.test(input);
      special.lastIndex = line.lastIndex;
    } else if (token === '/*') {
      edge.lastIndex = end;
      let depth = 1;
      let nested = false;
      const remove = !/[!+]/.test(input[end]) && !input.startsWith('M!', end);
      while (depth) {
        const next = edge.exec(input)?.[0];
        if (!next) return;
        if (next === '*/') depth--;
        else if (next === '/*') {
          nested = true;
          if (mode.nested) depth++;
        } else return; // A template can generate either delimiter.
      }
      special.lastIndex = edge.lastIndex;
      spans.push({ start, end: special.lastIndex, remove, nested });
    } else if (token === '[') {
      if (!mode.brackets) continue;
      let i = input.indexOf(']', end);
      while (i !== -1 && input[i + 1] === ']') i = input.indexOf(']', i + 2);
      if (i < 0) return;
      special.lastIndex = i + 1;
    } else if (token[0] === '$') {
      delimiter.lastIndex = start;
      if (delimiter.test(input)) continue;
      const close = input.indexOf(token, end);
      if (close < 0) return;
      // Bound line comments and possible block openers by the dollar delimiter.
      if (!offset && sqlBody(input, start, close + token.length)) {
        scan(input.slice(0, close), end, close, mode, spans);
      }
      spans.push({ start: close, end: close + token.length, remove: false });
      special.lastIndex = close + token.length;
    } else if (token[0] === '@' || token === '://' || token[0] === '.') {
      // Client path globs and SQLite shell expectations can contain SQL text.
      return;
    } else if (token[0] === '{') {
      const at = actionEnd(input, end, token[1] === '{' ? '}}' : `${token[1]}}`);
      if (at < 0) return;
      special.lastIndex = at + 2;
    } else if (token === "'" || token === '"' || token === '`') {
      special.lastIndex = quoted(input, start, mode);
    } else {
      command.lastIndex = stdin.lastIndex = fromStdin.lastIndex = start;
      const row = command.exec(input)?.[0];
      if (stdin.test(input) || (row && /^\\copy\b.*\bstdin\b/i.test(row))) {
        if (!row && !fromStdin.test(input)) return;
        terminator.lastIndex = end;
        if (!terminator.test(input)) return;
        special.lastIndex = terminator.lastIndex;
        const newline = input.slice(end, special.lastIndex).search(/[\r\n]/);
        if (newline >= 0) spans.push({ start: end + newline, end: special.lastIndex, remove: false });
      } else if (row) {
        if (!row.startsWith('\\') && (/['"`$[]/.test(row) || (token !== '!' && row.includes('/*')))) return;
        special.lastIndex = command.lastIndex;
      }
    }
  }
}

// Match ordinary blocks under standard SQL, MySQL (with and without
// backslash escapes), SQLite, SQL Server and PostgreSQL. Skip readings
// that cannot differ before the last ordinary opener.
export function sqlBlocks(input: string) {
  // Simple directives, including backtick-quoted table names in dumps,
  // need only the line table. Other quotes or dashes can affect later SQL.
  const opener = /\/\*(?!(?:[!+]|M!)(?:[^*'"`\r\n-]|`\w+`)*\*\/)/g;
  let limit = 0;
  while (opener.test(input)) limit = opener.lastIndex;
  const spans: Span[] = [];
  scan(input, 0, limit, {}, spans);
  if (!spans.length) return spans;
  const prefix = input.slice(0, limit);
  const readings: Reading[] = [];
  if (/[\\#]|--\S/.test(prefix)) readings.push({ mysql: true, escapes: true });
  if (prefix.includes('\\') && /#|--\S/.test(prefix)) readings.push({ mysql: true });
  // A simple [name] contains no delimiter in either reading.
  if (/\[(?![\w. ]*\](?!\]))/.test(prefix)) readings.push({ brackets: true }, { brackets: true, nested: true });
  if (spans.some((s) => s.nested)) readings.push({ nested: true });
  let agreed = spans.filter((s) => !s.nested);
  for (const reading of readings) {
    const other: Span[] = [];
    scan(input, 0, limit, reading, other);
    let i = 0;
    agreed = agreed.filter((span) => {
      while (i < other.length && other[i].start < span.start) i++;
      return other[i]?.start === span.start && other[i].end === span.end;
    });
  }
  return agreed;
}
