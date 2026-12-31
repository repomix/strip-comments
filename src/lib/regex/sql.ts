import { Kind } from '../comments.js';
import type { Profile, TableReader } from './profile.js';
import { strings } from './strings.js';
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
  /--|\/\*|['"`[]|\{[{%#]|\$(?<![\w$\x80-\uffff]\$)(?:[a-z_\x80-\uffff][\w\x80-\uffff]*)?\$|\.check[ \t]+<<|:\/\/|@[^@\s;]*\/\*|[#\\!]/gi;
const commandWord = /\b(?:spool|host|stdin)\b/gi;
const command = /(?<=^[ \t]*)(?:\\(?:\w+|!)|spool\b|host\b|!).*/imy;
const stdin = /\bstdin\b/iy;
const fromStdin = /(?<=\bfrom\s+)stdin/iy;
const delimiter = /(?<=^[ \t]*delimiter[ \t]+)\$\$/imy;
const terminator = /^\\\.$/gm;
const line = /.*/y;
const edge = /\*\/|\/\*|\{[{%#]/g;

function next(pattern: RegExp, input: string, pos: number) {
  pattern.lastIndex = pos;
  return pattern.exec(input);
}

function scan(
  input: string,
  offset: number,
  limit: number,
  mode: Reading,
  spans: Span[],
  word = next(commandWord, input, offset),
) {
  // Keep words separate so the regex engine can skip ahead to punctuation.
  // Reuse the later match until consumed, even on long runs of one kind.
  let pos = offset;
  let symbol = next(special, input, pos);
  const prefix = input.slice(0, limit);
  while (pos < limit) {
    if (symbol && symbol.index < pos) symbol = next(special, input, pos);
    if (word && word.index < pos) word = next(commandWord, prefix, pos);
    const match = word && (!symbol || word.index < symbol.index) ? word : symbol;
    if (!match || match.index >= limit) return;
    const start = match.index;
    const token = match[0];
    const end = start + token.length;
    pos = end;
    // These markers only bound the search for blocks. The table owns lines.
    if (token === '--' || (token === '#' && mode.mysql)) {
      if (token === '--' && mode.mysql && /\S/.test(input[end])) continue;
      line.lastIndex = end;
      line.test(input);
      pos = line.lastIndex;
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
      pos = edge.lastIndex;
      spans.push({ start, end: pos, remove, nested });
    } else if (token === '[') {
      if (!mode.brackets) continue;
      let i = input.indexOf(']', end);
      while (i !== -1 && input[i + 1] === ']') i = input.indexOf(']', i + 2);
      if (i < 0) return;
      pos = i + 1;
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
      pos = close + token.length;
    } else if (token[0] === '@' || token === '://' || token[0] === '.') {
      // Client path globs and SQLite shell expectations can contain SQL text.
      return;
    } else if (token[0] === '{') {
      const at = actionEnd(input, end, token[1] === '{' ? '}}' : `${token[1]}}`);
      if (at < 0) return;
      pos = at + 2;
    } else if (token === "'" || token === '"' || token === '`') {
      pos = quoted(input, start, mode);
    } else {
      command.lastIndex = stdin.lastIndex = fromStdin.lastIndex = start;
      const row = command.exec(input)?.[0];
      if (stdin.test(input) || (row && /^\\copy\b.*\bstdin\b/i.test(row))) {
        if (!row && !fromStdin.test(input)) return;
        terminator.lastIndex = end;
        if (!terminator.test(input)) return;
        pos = terminator.lastIndex;
        const newline = input.slice(end, pos).search(/[\r\n]/);
        if (newline >= 0) spans.push({ start: end + newline, end: pos, remove: false });
      } else if (row) {
        if (!row.startsWith('\\') && (/['"`$[]/.test(row) || (token !== '!' && row.includes('/*')))) return;
        pos = command.lastIndex;
      }
    }
  }
}

// Match ordinary blocks under standard SQL, MySQL (with and without
// backslash escapes), SQLite, SQL Server and PostgreSQL. Skip readings
// that cannot differ before the last ordinary opener.
function sqlBlocks(input: string) {
  // Simple directives, including backtick-quoted table names in dumps,
  // need only the line table. Other quotes or dashes can affect later SQL.
  const opener = /\/\*(?!(?:[!+]|M!)(?:[^*'"`\r\n-]|`\w+`)*\*\/)/g;
  let limit = 0;
  while (opener.test(input)) limit = opener.lastIndex;
  const spans: Span[] = [];
  if (!limit) return spans;
  const prefix = input.slice(0, limit);
  // Most files have none of these words. Check once across all readings.
  const firstWord = next(commandWord, prefix, 0);
  scan(input, 0, limit, {}, spans, firstWord);
  if (!spans.length) return spans;
  const readings: Reading[] = [];
  if (/[\\#]|--\S/.test(prefix)) readings.push({ mysql: true, escapes: true });
  // The two MySQL readings differ only if a backslash can escape a quote.
  if (prefix.includes('\\') && /#|--\S/.test(prefix) && /\\['"`]/.test(input)) readings.push({ mysql: true });
  // A simple [name] contains no delimiter in either reading.
  if (/\[(?![\w. ]*\](?!\]))/.test(prefix)) readings.push({ brackets: true });
  if (spans.some((s) => s.nested)) readings.push({ nested: true });
  let agreed = spans.filter((s) => !s.nested);
  for (const reading of readings) {
    const other: Span[] = [];
    scan(input, 0, limit, reading, other, firstWord);
    // Bracketed names can hide or expose a nested opener.
    if (reading.brackets && !reading.nested && other.some((s) => s.nested)) {
      readings.push({ brackets: true, nested: true });
    }
    let i = 0;
    agreed = agreed.filter((span) => {
      while (i < other.length && other[i].start < span.start) i++;
      return other[i]?.start === span.start && other[i].end === span.end;
    });
  }
  return agreed;
}

const closingLine = /^(?:(?!\/\*).)*?\*\//;
const drivePath = /'[a-z]:\\(?:[^'\r\n]*\\)?'/i;

function lineStarts(ranges: number[]) {
  const starts = new Set<number>();
  for (let i = 1; i < ranges.length; i += 3) starts.add(ranges[i]);
  return starts;
}

export function tokenizeSql(input: string, profile: Profile, outerEnd: number, table: TableReader): number[] {
  const hasBlocks = input.includes('/*');
  const hasPath = input.includes('\\') && drivePath.test(input);
  if (!hasBlocks && !hasPath) return table(input, profile, outerEnd);
  // Read line comments in the gaps, including the tail after any doubtful
  // block. Quotes or dashes inside retained blocks cannot affect the table.
  const blocks = hasBlocks ? sqlBlocks(input) : [];
  const lineProfile = { ...profile, open: undefined };
  const gapProfile = hasBlocks ? { ...lineProfile, strings: strings.sqlGaps } : profile;
  // A quote inside a block can change the meaning of a later --. In
  // that case only trust line starts also seen in the unmasked source.
  const original =
    input.includes('--') && blocks.some(({ start, end }) => /['"`]/.test(input.slice(start, end)))
      ? lineStarts(table(input, lineProfile, outerEnd))
      : undefined;
  const found: number[] = [];
  let last = 0;
  let disputed = false;
  function lines(end: number) {
    const gap = input.slice(last, end);
    const limit = gap.lastIndexOf('--') + 1;
    if (!limit) return;
    const ranges = table(gap, gapProfile, limit);
    // SQL Server paths like 'C:\logs\' end at the quote. In MySQL the
    // same quote may be escaped. Keep -- inside a value in either reading.
    const standard =
      hasPath && drivePath.test(gap)
        ? lineStarts(table(gap, { ...gapProfile, strings: strings.sqlStandard }, limit))
        : undefined;
    const opener = gap.indexOf('/*');
    for (let i = 0; i < ranges.length; i += 3) {
      // Never let a line erase a possible closing delimiter in a retained
      // block. An opener in the line comment itself does not count.
      const at = ranges[i + 1];
      if (opener >= 0 && opener < at && closingLine.test(gap.slice(at, ranges[i + 2]))) continue;
      const start = last + at;
      if (original && !original.has(start)) continue;
      if (standard && !standard.has(at)) {
        disputed = true;
        continue;
      }
      // After skipping a disputed line, first must not advance to MySQL
      // subtraction (2--1). Resume at a line both dialects recognize.
      if (disputed && /\S/.test(input[start + 2] ?? '')) continue;
      disputed = false;
      found.push(ranges[i], start, last + ranges[i + 2]);
    }
  }
  for (const { start, end, remove } of blocks) {
    lines(start);
    if (remove) found.push(Kind.Block, start, end);
    last = end;
  }
  lines(input.length);
  return found;
}
