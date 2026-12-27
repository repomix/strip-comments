/**
 * String rules for the languages whose literals the shared QUOTED pattern
 * cannot read. A rule is found by the first character of the literal and says
 * how it ends. `skipString` walks any of them in one pass, so a new literal is
 * a new row here, not new code.
 *
 * An unterminated literal keeps the text up to the end of its line, or the rest
 * of the input if it may span lines: leaving a comment is better than cutting code.
 */

interface Literal {
  /** Text that ends the literal. */
  close: string;
  /** The character after this text is part of the literal. */
  escapePrefix?: string;
  /** Without this, a line break ends the literal. */
  multiline?: boolean;
}

/** The pattern is sticky. It reads a prefix such as `r#` by lookbehind. */
type Rule = [open: RegExp, literal: Literal | ((match: RegExpExecArray) => Literal)];

/** Rules by first character, tried in order. */
export type Strings = Record<string, Rule[]>;

const backslash = '\\';
const multiline = true;

/** A literal between two equal quotes. */
const quoted = (quote: string, options: Omit<Literal, 'close'> = { escapePrefix: backslash }): Rule => [
  new RegExp(quote, 'y'),
  { close: quote, ...options },
];

const c: Strings = {
  '"': [
    [/(?<=(?<!\w)(?:u8|[uUL])?R)"([^\s()\\]{0,16})\(/y, ([, tag]) => ({ close: `)${tag}"`, multiline })],
    quoted('"'),
  ],
  // Allow case immediately before a character literal. Bound the search
  // for the start of a number such as 0xFF'FF or 1'000'000.
  "'": [[/(?<!\b\d[\w'.]{0,30})'/y, { close: "'", escapePrefix: backslash }]],
};

const java: Strings = {
  '"': [quoted('"""', { escapePrefix: backslash, multiline }), quoted('"')],
  "'": [quoted("'")],
};

const go: Strings = {
  '"': [quoted('"')],
  "'": [quoted("'")],
  '`': [quoted('`', { multiline })],
  // Directives are not comments, and their file patterns may contain `/*`.
  '/': [[/\/\/go:/y, { close: '\n' }]],
};

export const strings = { c, java, go };

function open(input: string, pos: number, strings: Strings): { literal: Literal; end: number } | null {
  for (const [regex, literal] of strings[input[pos]] || []) {
    regex.lastIndex = pos;
    if (typeof literal === 'function') {
      const match = regex.exec(input);
      if (match) return { literal: literal(match), end: regex.lastIndex };
    } else if (regex.test(input)) return { literal, end: regex.lastIndex };
  }
  return null;
}

/** Returns the end of a literal, or -1 if none opens at pos. */
export function skipString(input: string, pos: number, strings: Strings): number {
  const first = open(input, pos, strings);
  if (!first) return -1;
  const { close, escapePrefix, multiline } = first.literal;
  let i = first.end;
  while (i < input.length) {
    const ch = input[i];
    if (ch === '\n' && !multiline) return i;
    if (escapePrefix && ch === '\\' && input.startsWith(escapePrefix, i)) {
      i += escapePrefix.length;
      i += input[i] === '\r' && input[i + 1] === '\n' ? 2 : 1;
    } else if (ch === close[0] && input.startsWith(close, i)) {
      return i + close.length;
    } else i++;
  }
  return input.length;
}
