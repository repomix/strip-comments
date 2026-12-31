import { Char } from '../scanner/chars.js';
import type { Profile } from './profile.js';
import { jinjaComment } from './templates.js';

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
  /** Optional sticky assertion at the start of the closing delimiter. */
  closeAt?: RegExp;
  /** A template heredoc ends on a line of its own outside interpolations. */
  tag?: string;
  /** A heredoc closes at a label on a subsequent line. */
  heredoc?: 'word' | 'line' | 'indented';
  /** Paired delimiters in percent literals can nest. */
  nest?: string;
  /** The character after this text is part of the literal. */
  escapePrefix?: string;
  /** Two successive delimiters stand for one literal quote. */
  doubled?: boolean;
  /** A backslash-z escape consumes following whitespace, including line breaks. */
  escapeWhitespace?: boolean;
  /** Without this, a line break ends the literal. */
  multiline?: boolean;
  /** Opens an expression ending at the matching bracket. */
  hole?: string;
  stops?: number;
}

/** The pattern is sticky. It reads a prefix such as `r#` by lookbehind. */
type Rule = [open: RegExp, literal: Literal | ((match: RegExpExecArray) => Literal | null)];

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

const luaQuote = { escapePrefix: backslash, escapeWhitespace: true };
const lua: Strings = {
  '"': [quoted('"', luaQuote)],
  "'": [quoted("'", luaQuote)],
  // Retain backtick-delimited examples in prose accepted by the old profile.
  '`': [quoted('`')],
  '[': [[/\[(={0,16})\[/y, ([, level]) => ({ close: `]${level}]`, multiline })]],
};

const go: Strings = {
  '"': [quoted('"')],
  "'": [quoted("'")],
  '`': [quoted('`', { multiline })],
  // Directives are not comments, and their file patterns may contain `/*`.
  '/': [[/\/\/go:/y, { close: '\n' }]],
};

// Backslashes protect quotes even in raw Python strings.
const pythonQuotes = (quote: string): Rule[] => [
  [
    new RegExp(`(?<=(?<!\\w)(?:r?[ft]|[ft]r))(${quote.repeat(3)}|${quote})`, 'iy'),
    ([, close]) => ({ close, multiline: close.length > 1, escapePrefix: backslash, hole: '{' }),
  ],
  quoted(quote.repeat(3), { escapePrefix: backslash, multiline }),
  quoted(quote),
];
const python: Strings = { '"': pythonQuotes('"'), "'": pythonQuotes("'") };

const rust: Strings = {
  '"': [
    [/(?<=(?<!\w)[bc]?r(#{0,16}))"/y, ([, hashes]) => ({ close: `"${hashes}`, multiline })],
    quoted('"', { escapePrefix: backslash, multiline }),
  ],
  // A quote without a closing one after a single character is a lifetime.
  "'": [[/'(?=\\|.')/uy, { close: "'", escapePrefix: backslash }]],
};

const kotlin: Strings = {
  '"': [quoted('"""', { multiline, hole: '${' }), quoted('"', { escapePrefix: backslash, hole: '${' })],
  "'": [quoted("'")],
  '`': [quoted('`', {})],
};

const dartQuotes = (quote: string): Rule[] => [
  [
    new RegExp(`(?<=(?<!\\w)r)(${quote.repeat(3)}|${quote})`, 'y'),
    ([, close]) => ({ close, multiline: close.length > 1 }),
  ],
  quoted(quote.repeat(3), { escapePrefix: backslash, multiline, hole: '${' }),
  quoted(quote, { escapePrefix: backslash, hole: '${' }),
];
const dart: Strings = { '"': dartQuotes('"'), "'": dartQuotes("'") };

const swift: Strings = {
  // Open at the hashes. A slash after them may follow a raw string: #"a"#/* c */.
  '#': [[/(#{1,16})\//y, ([, hashes]) => ({ close: `/${hashes}`, escapePrefix: backslash })]],
  '"': [
    [
      /(?<=(#{1,16}))("""|")/y,
      ([, hashes, quote]) => ({
        close: quote + hashes,
        escapePrefix: `\\${hashes}`,
        hole: `\\${hashes}(`,
        multiline: quote !== '"',
      }),
    ],
    quoted('"""', { escapePrefix: backslash, multiline, hole: '\\(' }),
    quoted('"', { escapePrefix: backslash, hole: '\\(' }),
  ],
  '`': [quoted('`', {})],
};

const csharp: Strings = {
  '"': [
    [/(?<=@\$|\$@)"/y, { close: '"', doubled: true, multiline, hole: '{' }],
    [/(?<=@)"/y, { close: '"', doubled: true, multiline }],
    [/(?<=(\${0,16}))("{3,16})/y, ([, dollars, close]) => ({ close, multiline, hole: '{'.repeat(dollars.length) })],
    [/(?<=\$)"/y, { close: '"', escapePrefix: backslash, hole: '{' }],
    quoted('"'),
  ],
  "'": [quoted("'")],
};

const php: Strings = {
  '"': [quoted('"', { escapePrefix: backslash, multiline, hole: '{$' })],
  "'": [quoted("'", { escapePrefix: backslash, multiline })],
  '`': [quoted('`', { escapePrefix: backslash, multiline, hole: '{$' })],
  '<': [[/<<<[ \t]*(["']?)(\w+)\1(?=\r?\n)/y, ([, , tag]) => ({ close: tag, heredoc: 'word' })]],
};

const PAIRS: Record<string, string> = { '(': ')', '[': ']', '{': '}', '<': '>' };

// Heredocs close at indentation. Raw sigils escape only their own delimiter.
const elixirOptions = (delimiter: string, raw = false) => ({
  multiline,
  closeAt: delimiter.length === 3 ? /(?<=\n[ \t]*)/y : raw ? /(?<!\\)/y : undefined,
  escapePrefix: raw ? undefined : backslash,
  hole: raw ? undefined : '#{',
});
const elixirQuotes = (quote: string): Rule[] => [
  quoted(quote.repeat(3), elixirOptions(quote.repeat(3))),
  quoted(quote, elixirOptions(quote)),
];

const elixir: Strings = {
  '"': elixirQuotes('"'),
  "'": elixirQuotes("'"),
  // A trailing question mark in a predicate belongs to the name.
  '?': [[/(?<![\p{L}\p{M}\p{N}_])\?(?:\\.|.)/uy, { close: '' }]],
  '~': [
    [
      /~([a-z]|[A-Z][A-Z0-9]*)("""|'''|[/"'([{<|])/y,
      ([, name, delimiter]) => ({
        close: PAIRS[delimiter] || delimiter,
        ...elixirOptions(delimiter, /[A-Z]/.test(name)),
      }),
    ],
  ],
};

const percent = (kind: string, bracket: string): Literal => ({
  close: PAIRS[bracket] || bracket,
  nest: PAIRS[bracket] && bracket,
  escapePrefix: backslash,
  multiline,
  hole: /[qwis]/.test(kind) ? undefined : '#{',
});

const rubyRegex = (multiline = false): Literal => ({ close: '/', escapePrefix: backslash, multiline, hole: '#{' });
// Only extend a regex across lines for /x. Each probe stops at the next
// unescaped slash, so successive probes cannot rescan the same gap.
function extendedRegex({ input, index }: RegExpExecArray) {
  const flags = /[imounse]*x[imounsex]*(?!\w)/y;
  flags.lastIndex = index + 1;
  if (flags.test(input)) return null;
  for (let i = index + 1; i < input.length; i++) {
    if (input[i] === '\\') i++;
    else if (input[i] === '/') {
      flags.lastIndex = i + 1;
      return flags.test(input) ? rubyRegex(true) : null;
    }
  }
  return null;
}

const section: Rule = [/\{\{~?#[a-zA-Z](?:(?!\{\{)[^\r\n])*?\}\}/y, { close: '' }];

const ruby: Strings = {
  // A closing tag's slash would otherwise open a Ruby regex.
  '{': [section, [/\{\{~?\/[a-zA-Z][\w.-]*[ \t]*~?\}\}/y, { close: '' }]],
  '?': [[/(?<===[ \t]*)\?#/y, { close: '' }]],
  '"': [quoted('"', { escapePrefix: backslash, multiline, hole: '#{' })],
  "'": [quoted("'", { escapePrefix: backslash, multiline })],
  '`': [quoted('`', { escapePrefix: backslash, multiline, hole: '#{' })],
  '<': [
    // `x <<name` appends. Only <<~name, <<-name and <<NAME open a heredoc.
    [
      /(?<![\w)\]])<<(?:[~-](?:(["'`])([^"'\r\n`]+)\1|(\w+))|(["'`]?)([A-Z_]\w*)\4)/y,
      ([, , quotedTag, indented, , plain]) => ({
        close: quotedTag || indented || plain,
        heredoc: plain ? 'line' : 'indented',
      }),
    ],
  ],
  '%': [
    // A quote before the first hash can change how the next line is read.
    // Stop the probe at the next percent sign so adjacent probes stay linear.
    [
      /(?<=(?:^|[\n=(,~[{])[ \t]*)%([qQwWiIrxs])([^a-zA-Z0-9\s])(?:(?<=#)|(?![^#%'"`\r\n]*['"`]))/y,
      ([, kind, bracket]) => percent(kind, bracket),
    ],
    // RDoc and Rails also pass percent literals without parentheses.
    [
      /(?<=(?:\.g?sub|(?<![\w@$.:])(?:assert_equal|assert_match|refute_match))[ \t]+)%r%(?=[^%'"`\r\n]*#)/y,
      percent('r', '%'),
    ],
    [/(?<=(?<![\w@$.:])assert_equal[ \t]+)%q;(?=[^%'"`\r\n]*#)/y, percent('q', ';')],
    [/(?<![\w)\]])%([qQwWiIrxs])([([{<|!/])/y, ([, kind, bracket]) => percent(kind, bracket)],
    [/(?:(?<![\w)\]}"'][ \t]*)|(?<=[A-Za-z_][ \t]+))%([([{<|!])/y, ([, bracket]) => percent('Q', bracket)],
  ],
  '/': [
    [/(?<=(?<!\?)[([{,]\s*:)\/(?=[,)])/y, { close: '' }],
    // Allow a regex to cross lines only at a value boundary or on a line of its own.
    [/(?<=(?:(?<![\\/])[=(,]|=>|=~)\s*|\+[ \t]+|:\s+)\/|(?<=(?<![\w@$.:])if[ \t]+)\/(?=\^)/y, extendedRegex],
    // Inside a method, require an indented pattern after a standalone slash.
    [/(?<=(?<!\\\r?)\n[ \t]+)\/(?=[ \t]*\r?\n[ \t])/y, extendedRegex],
    // A slash after a value divides. It opens a regex after an operator or a keyword,
    // and after names that can only be methods.
    [
      /(?<!(?:[)\]}"']|\w[?!]?)[ \t]*)\/|(?<=(?:\b(?:when|if|elsif|unless|while|until|and|or|not|return|split)|\w[?!])[ \t]+)\/(?![\s=])/y,
      rubyRegex(),
    ],
    // `name /x/, y` passes a regex. It divides if the next slash is inside a string
    // or opens a regex, as in `name /2, "/x"`, or if a value follows that slash.
    [
      /(?<=(?<![\w@$])[A-Za-z_]\w*[ \t]+)\/(?![\s=]|[^/\n]*(?:=~[ \t]*|\(|[ \t([{,]["'][^"'/\n]*)\/)(?=(?:\\.|[^\\/\n])+\/[imxounse]*[ \t]*(?:[^\s\w"'/]|\r?\n|$|(?:if|unless|and|or|do|then|rescue|end)\b))/y,
      rubyRegex(),
    ],
  ],
  // Punctuation globals such as $' consist of just the two characters.
  $: [[/\$["'`/<]/y, { close: '' }]],
};

const url = (options: Partial<Literal> = {}): Rule => [
  /(?<=(?<![\w-])url)\((?!\s*~?["'])/iy,
  { close: ')', escapePrefix: backslash, multiline, ...options },
];
const css: Strings = { '"': [quoted('"')], "'": [quoted("'")], '(': [url()] };
const interpolated = { escapePrefix: backslash, hole: '#{' };
const sass: Strings = {
  '"': [quoted('"', interpolated)],
  "'": [quoted("'", interpolated)],
  '(': [url(interpolated)],
};
// Backticks hold inline JavaScript, where a regex may contain `/*`.
const less: Strings = { ...css, '`': [quoted('`', { escapePrefix: backslash, multiline })] };

const sql: Strings = {
  // Without -- there is no SQL line comment to protect. Skipping quotes
  // in such a tag could change how a later line is stripped.
  '{': [[/(?<=^[ \t]*|[%#}]\}[ \t]*)\{#(?:(?!\{#|#\}|--)[\s\S])*?--(?:(?!\{#)[\s\S])*?#\}/my, { close: '' }]],
  '"': [quoted('"', { escapePrefix: backslash, doubled: true, multiline })],
  // A word-internal apostrophe in dollar-quoted prose must not shift
  // subsequent strings. Allow the common single-letter SQL prefixes.
  "'": [
    // Standard SQL writes ESCAPE '\'. MySQL doubles the backslash.
    [/'\\'(?!')(?<=\bescape\s*N?'\\')/iy, { close: '' }],
    // Oracle picks its own delimiter: q'[it's]'.
    [/(?<=(?<!\w)N?Q)'(\S)/iy, ([, bracket]) => ({ close: `${PAIRS[bracket] || bracket}'`, multiline })],
    [/(?<!\w)'|(?<=(?<!\w)[NEBX])'/iy, { close: "'", escapePrefix: backslash, doubled: true, multiline }],
  ],
  '`': [quoted('`', { doubled: true, multiline })],
};

// In the gaps, bracketed names and executable directives can still
// contain -- even after the block reader has stopped.
const sqlGaps: Strings = {
  ...sql,
  // Dumps contain many simple values. Skip them in one match.
  "'": [[/(?<!\w)'[^'\\]*'(?!')/y, { close: '' }], ...sql["'"]],
  '[': [[/\[[^['"`\]\r\n]*\]/y, { close: '' }]],
  '/': [[/\/\*(?:[!+]|M!)/y, { close: '*/', multiline }]],
};

// A trailing backslash does not escape the quote in standard SQL.
// E strings and Oracle q strings still use their own escaping rules.
const sqlStandard: Strings = {
  ...sqlGaps,
  "'": [[/(?<!\w)'|(?<=(?<!\w)[NBX])'/iy, { close: "'", doubled: true, multiline }], ...sql["'"]],
};

// The last three quotes close the value. One or two more belong to its text.
const toml: Strings = {
  '{': [[jinjaComment, { close: '' }]],
  '<': [[/<%#(?:(?!<%#)[\s\S])*?%>/y, { close: '' }]],
  '"': [quoted('"""', { multiline, escapePrefix: backslash, closeAt: /"""(?!")/y }), quoted('"')],
  "'": [quoted("'''", { multiline, closeAt: /'''(?!')/y }), quoted("'", {})],
};

const cmake: Strings = {
  '"': [quoted('"', { escapePrefix: backslash, multiline })],
  '[': [[/(?<![^\s("])\[(=*)\[/y, ([, level]) => ({ close: `]${level}]`, multiline })]],
};

const hcl: Strings = {
  '{': [
    [/\{%(?:(?!\{%)[^\r\n])*?%\}/y, { close: '' }],
    [jinjaComment, { close: '' }],
    // Do not cross an assignment, string or heredoc in an ordinary object.
    [/(?<=^[ \t]*)\{#(?:(?!\{#|#\})[^\r\n])*?\r?\n(?:(?!\{#|#\})[^"=<])*?#\}(?=[ \t]*(?:$|#|\/\/))/my, { close: '' }],
    [/\{\{(?:-[ \t]+)?\/\*(?:(?!\{\{|\*\/)[\s\S])*?\*\/(?:[ \t]+-)?\}\}/y, { close: '' }],
  ],
  // Read complete ERB output tags before treating their Ruby quotes as
  // the end of the value. Leave the rest to the usual HCL string rules.
  '"': [
    [
      /"(?:(?:(?!<%=|[$%]\{)[^"\r\n])*?<%=(?:(?!<%=|%>|[$%]\{)[^\r\n])*?%>(?=[^<"\r\n]*[<"]))*/y,
      { close: '"', escapePrefix: backslash, hole: '${', multiline },
    ],
  ],
  '<': [[/<<-?([^\s<]+)[ \t]*(?=\r?\n)/y, ([, tag]) => ({ close: '\n', tag, hole: '${', multiline })]],
};

const nix: Strings = {
  '"': [quoted('"', { escapePrefix: backslash, hole: '${', multiline })],
  "'": [
    // Apostrophes cannot extend a path component as they can an identifier.
    [/(?<=(?<!\/)\/[\w+.-]+)''/y, { close: "''", hole: '${', multiline }],
    // Consume the rest of an identifier such as foldl' or call''.
    [/(?<=[a-zA-Z_][\w-]*)'[\w'-]*/y, { close: '' }],
    [/''/y, { close: "''", hole: '${', multiline }],
  ],
  // A bare URI may contain /* and apostrophes. Probe only at the colon.
  ':': [[/(?<=[a-zA-Z][a-zA-Z0-9+.-]*):[\w%/?:@&=+$,.!~*'-]+/y, { close: '' }]],
};

const haskell: Strings = {
  '"': [quoted('"', { escapePrefix: backslash, multiline })],
  // A prime in foldl' or a promoted constructor is not a character literal.
  "'": [
    [/(?<=[\p{L}\p{N}_])'+/uy, { close: '' }],
    [/'(?:\\(?:[a-zA-Z0-9]+|\^.|.)|[^\\'\r\n])'/uy, { close: '' }],
  ],
  '{': [
    [/\{-#/y, { close: '#-}', multiline }],
    [/\{-[ \t]*stack\b/y, { close: '-}', multiline }],
  ],
  '[': [[/\[(?:[A-Z][\w']*\.)*[a-z_][\w']*\||\[\|\|?/y, { close: '|]', multiline }]],
  // Consume a whole run once, even when a long sequence of dashes ends in an operator.
  '-': [
    [/--[ \t]*stack[ \t]+(?:--|script|runhaskell)/y, { close: '\n' }],
    [/(?<=[!#$%&*+./<=>?@\\^|~:\p{S}])--+|--+(?=[!#$%&*+./<=>?@\\^|~:\p{S}])/uy, { close: '' }],
  ],
};

const graphql: Strings = {
  '{': [section],
  // ERB ends at the first %>, even inside a Ruby string.
  '<': [[/<%=(?:(?!<%=)[\s\S])*?%>/y, { close: '' }]],
  // Only a backslash immediately before three quotes escapes a block delimiter.
  '"': [quoted('"""', { multiline, closeAt: /(?<!\\)/y }), quoted('"')],
};

const zig: Strings = {
  '"': [quoted('"', { escapePrefix: backslash, multiline })],
  "'": [quoted("'")],
  '\\': [[/\\\\[^\r\n]*/y, { close: '' }]],
};

const scala: Strings = {
  '/': [
    // Scala CLI reads these lines before compilation.
    [/(?<=^\uFEFF?[ \t]*)\/\/>[^\r\n]*/my, { close: '' }],
    // Check both slashes first so repeated :/ cannot rescan the line.
    [/(?=\/\/)(?<=<([a-zA-Z_][\w.:-]*)>[^<>\r\n]*:)\/\/[^<>\r\n]*<\/\1>/y, { close: '' }],
  ],
  '"': [
    // A trailing run of quotes closes at the last three.
    [/(?<=[\p{L}\p{N}_$`])"""/uy, { close: '"""', closeAt: /(?!"""")/y, multiline, hole: '${' }],
    quoted('"""', { closeAt: /(?!"""")/y, multiline }),
    [/(?<=[\p{L}\p{N}_$`])"/uy, { close: '"', escapePrefix: backslash, multiline, hole: '${' }],
    quoted('"'),
  ],
  "'": [[/'(?=\\|.')/uy, { close: "'", escapePrefix: backslash }]],
  '`': [quoted('`', {})],
};

const groovy: Strings = {
  "'": [quoted("'''", { escapePrefix: backslash, multiline }), quoted("'")],
  '"': [
    quoted('"""', { escapePrefix: backslash, multiline, hole: '${' }),
    quoted('"', { escapePrefix: backslash, hole: '${' }),
  ],
  $: [[/\$\//y, { close: '/$', multiline, hole: '${' }]],
  // A slash after a value divides. Slashy strings escape only the closing slash.
  '/': [
    // Spaced division can continue on another line or follow a postfix operator.
    // Leave / / to the slashy rule, including at the start of a new statement.
    [
      /(?<!(?<!\.)\b(?:return|case|throw|assert|in)\s*)(?<=(?:[\p{L}\p{N}_$)\]}"']|\+\+|--)\s*)\/(?=\s+[^\s/])/uy,
      { close: '' },
    ],
    [
      /(?<![^*]\/)(?:(?<![\p{L}\p{N}_$)\]}"'][ \t]*)|(?<=\b(?:return|case|throw|assert|in)[ \t]+))\/(?![/*])/uy,
      { close: '/', closeAt: /(?<!\\)/y, multiline, hole: '${' },
    ],
  ],
};

const rQuote = { escapePrefix: backslash, multiline };
const rawR: Rule = [
  /(?<=[Rr])(["'])(-*)([([{])/y,
  ([, quote, dashes, bracket]) => ({
    close: ')]}'['([{'.indexOf(bracket)] + dashes + quote,
    multiline,
  }),
];
const r: Strings = {
  '"': [rawR, quoted('"', rQuote)],
  "'": [rawR, quoted("'", rQuote)],
  '`': [quoted('`', rQuote)],
  '%': [quoted('%', {})], // User-defined operators such as %#%.
};

export const strings = {
  r,
  elixir,
  lua,
  sql,
  sqlGaps,
  sqlStandard,
  css,
  sass,
  less,
  ruby,
  php,
  swift,
  csharp,
  rust,
  kotlin,
  dart,
  python,
  c,
  java,
  go,
  toml,
  cmake,
  hcl,
  nix,
  haskell,
  graphql,
  zig,
  scala,
  groovy,
};

function open(input: string, pos: number, strings: Strings): { literal: Literal; end: number } | null {
  const rules = strings[input[pos]];
  if (!rules) return null;
  for (const rule of rules) {
    const regex = rule[0];
    const literal = rule[1];
    regex.lastIndex = pos;
    if (typeof literal === 'function') {
      const match = regex.exec(input);
      const value = match && literal(match);
      if (value) return { literal: value, end: regex.lastIndex };
    } else if (regex.test(input)) return { literal, end: regex.lastIndex };
  }
  return null;
}

// Compare one physical line at a time. A label can be arbitrarily long,
// so do not compile it as a pattern or look beyond the current line.
function skipHeredoc(input: string, pos: number, literal: Literal, strings: Strings) {
  let end = input.indexOf('\n', pos);
  const tags = [literal];
  // Ruby can open several bodies on one line. Consume them in order.
  if (literal.heredoc !== 'word') {
    for (let i = pos; i < end; i++) {
      if (input[i] !== '<') continue;
      const next = open(input, i, strings);
      if (next?.literal.heredoc) {
        tags.push(next.literal);
        i = next.end - 1;
      }
    }
  }
  let pending = 0;
  while (end !== -1) {
    const start = end + 1;
    end = input.indexOf('\n', start);
    const line = input.slice(start, end === -1 ? input.length : end);
    const { close: tag, heredoc } = tags[pending];
    const indent = heredoc === 'line' ? 0 : line.search(/[^ \t]/);
    if (indent === -1 || !line.startsWith(tag, indent)) continue;
    const tail = line.slice(indent + tag.length);
    if (heredoc !== 'word' ? !/^\r?$/.test(tail) : /^\w/.test(tail)) continue;
    if (++pending === tags.length) return start + indent + tag.length;
  }
  return input.length;
}

interface Frame {
  literal: Literal;
  /** Zero in text, positive while balancing brackets in an expression. */
  depth: number;
  nested: number;
}

function stopMask(literal: Literal, strings: Strings) {
  // Shifts use the low five bits. Collisions only add probes, and even a
  // one-off delimiter needs no separate table allocation.
  let stops = literal.multiline ? 0 : 1 << Char.LineFeed;
  for (const value of Object.values(literal)) {
    if (typeof value === 'string' && value) stops |= 1 << value.charCodeAt(0);
  }
  if (strings === hcl && literal.hole) stops |= 1 << Char.Percent;
  return stops;
}

/** Returns the end of a literal, or -1 if none opens at pos. */
// The comments that can hide a quote or bracket in an expression.
type Comments = Partial<Pick<Profile, 'open' | 'line' | 'nested' | 'triple'>>;

export function skipString(input: string, pos: number, strings: Strings, profile: Comments): number {
  const first = open(input, pos, strings);
  if (!first) return -1;
  if (first.literal.heredoc) return skipHeredoc(input, first.end, first.literal, strings);
  if (!first.literal.close) return first.end;
  const stack: Frame[] = [{ literal: first.literal, depth: 0, nested: 0 }];
  let i = first.end;
  while (i < input.length) {
    const top = stack[stack.length - 1];
    if (!top.depth) {
      top.literal.stops ??= stopMask(top.literal, strings);
      const stops = top.literal.stops;
      while (i < input.length && !(stops & (1 << input.charCodeAt(i)))) i++;
      if (i === input.length) break;
    }
    const { close, escapePrefix, multiline, hole } = top.literal;
    const ch = input[i];
    if (top.depth) {
      // Keep comments inside expressions verbatim. Ignore their quotes and brackets.
      // In Python a hash often belongs to a format specifier such as {addr:#x}.
      if (strings !== python && profile.line) {
        profile.line.lastIndex = i;
        if (profile.line.test(input)) {
          i = profile.line.lastIndex;
          continue;
        }
      }
      if (ch === '/' && input[i + 1] === '*' && profile.open && !profile.triple) {
        let depth = 1;
        i += 2;
        while (i < input.length && depth) {
          if (input.startsWith('*/', i)) {
            depth--;
            i += 2;
          } else if (profile.nested && input.startsWith('/*', i)) {
            depth++;
            i += 2;
          } else i++;
        }
        continue;
      }
      const inner = strings[ch] && open(input, i, strings);
      if (inner) {
        if (inner.literal.heredoc) return input.length;
        if (inner.literal.close) stack.push({ literal: inner.literal, depth: 0, nested: 0 });
        i = inner.end;
        continue;
      }
      const parentheses = hole?.endsWith('(');
      if (ch === (parentheses ? '(' : '{')) top.depth++;
      if (ch === (parentheses ? ')' : '}')) top.depth--;
      i++;
    } else if (ch === '\n' && !multiline) {
      // An unmatched quote inside an expression can be a format fill character.
      // Recover at the next line without interrupting a valid multiline hole.
      if (!first.literal.multiline) return i;
      while (stack.length && !stack[stack.length - 1].literal.multiline) stack.pop();
    } else if (close === '/$' && ch === '$' && (input[i + 1] === '$' || input[i + 1] === '/')) {
      i += 2;
    } else if (strings === scala && hole && ch === '$' && (input[i + 1] === '$' || input[i + 1] === '"')) {
      i += 2;
    } else if (hole && strings === nix && ch === '$' && input[i + 1] === '$') {
      i += 2;
    } else if (hole && strings === hcl && (ch === '$' || ch === '%') && input[i + 1] === ch && input[i + 2] === '{') {
      i += 3;
    } else if (
      hole &&
      ((ch === hole[0] && input.startsWith(hole, i)) || (strings === hcl && ch === '%' && input[i + 1] === '{'))
    ) {
      if (hole === '{' && input[i + 1] === '{') i += 2;
      else {
        top.depth = 1;
        i += hole.length;
      }
    } else if (escapePrefix && ch === '\\' && input.startsWith(escapePrefix, i)) {
      i += escapePrefix.length;
      // An invalid escape may make Groovy lex three quotes as two adjacent
      // literals followed by other code. Keep the ambiguous suffix intact.
      if (strings === groovy && close.length === 3 && !/[btnfrs"'\\$0-7u\r\n]/.test(input[i])) return input.length;
      if (strings === haskell && /\s/.test(input[i])) {
        while (i < input.length && /\s/.test(input[i])) i++;
        if (input[i] === '\\') i++;
        continue;
      }
      if (top.literal.escapeWhitespace && input[i] === 'z') {
        i++;
        while (i < input.length && /[ \t\n\r\v\f]/.test(input[i])) i++;
        continue;
      }
      i += input[i] === '\r' && input[i + 1] === '\n' ? 2 : 1;
    } else if (ch === close[0] && input.startsWith(close, i)) {
      // In indented Nix strings two apostrophes can also introduce an escape.
      if (strings === nix && ch === "'") {
        const next = input[i + 2];
        if (next === "'" || next === '$' || next === '\\') {
          i += next === '\\' ? 4 : 3;
          continue;
        }
      }
      const { closeAt, tag } = top.literal;
      if (tag) {
        const lf = input.indexOf('\n', i + 1);
        const end = lf < 0 ? input.length : lf;
        if (input.slice(i + 1, end).trim() !== tag) {
          i++;
          continue;
        }
        i = end - 1;
      }
      if (closeAt) {
        closeAt.lastIndex = i;
        if (!closeAt.test(input)) {
          i++;
          continue;
        }
      }
      if (top.nested) {
        top.nested--;
        i++;
        continue;
      }
      if (top.literal.doubled && input[i + 1] === close) {
        i += 2;
        continue;
      }
      i += close.length;
      stack.pop();
      if (!stack.length) return i;
    } else {
      if (ch === top.literal.nest) top.nested++;
      i++;
    }
  }
  return input.length;
}
