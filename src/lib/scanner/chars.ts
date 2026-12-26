export const enum Char {
  Tab = 9,
  LineFeed = 10,
  VerticalTab = 11,
  FormFeed = 12,
  CarriageReturn = 13,
  Space = 32,
  Exclamation = 33,
  DoubleQuote = 34,
  Hash = 35,
  Dollar = 36,
  Percent = 37,
  Ampersand = 38,
  SingleQuote = 39,
  ParenOpen = 40,
  ParenClose = 41,
  Asterisk = 42,
  Plus = 43,
  Comma = 44,
  Minus = 45,
  Dot = 46,
  Slash = 47,
  Digit0 = 48,
  Digit9 = 57,
  Colon = 58,
  Semicolon = 59,
  LessThan = 60,
  Equals = 61,
  GreaterThan = 62,
  Question = 63,
  UpperA = 65,
  UpperZ = 90,
  BracketOpen = 91,
  Backslash = 92,
  BracketClose = 93,
  Underscore = 95,
  Backtick = 96,
  LowerA = 97,
  LowerE = 101,
  LowerU = 117,
  LowerZ = 122,
  BraceOpen = 123,
  Pipe = 124,
  BraceClose = 125,
  NoBreakSpace = 0xa0,
  OghamSpaceMark = 0x1680,
  EnQuad = 0x2000,
  HairSpace = 0x200a,
  LineSeparator = 0x2028,
  ParagraphSeparator = 0x2029,
  NarrowNoBreakSpace = 0x202f,
  MediumMathematicalSpace = 0x205f,
  IdeographicSpace = 0x3000,
  ByteOrderMark = 0xfeff,
}

// Kinds of open brackets on the stack.
export const enum Bracket {
  Brace = 0, // a block: a `/` after its `}` starts a regex
  ObjectBrace = 7, // an object literal or other expression: a `/` after its `}` is division
  ExpressionBody = 8, // the body of a function or class expression: a block inside, a value after
  TemplateExpr = 1,
  JsxChildExpr = 2,
  JsxAttrExpr = 3,
  JsxElement = 4,
  JsxTagTemplate = 11, // a template literal type in a tag's type arguments
  JsxAttrElement = 10, // an element as an attribute value: `<X a=<Y /> />`
  Paren = 5,
  ControlParen = 6,
  ForParen = 9, // `for (...)`: like ControlParen, and the only place where `of` is a keyword
}

// Scanner modes.
export const enum Mode {
  Js = 0,
  JsxTag = 1,
  JsxChildren = 2,
}

// Same as the javascript profile in `lib/languages.js`.
export const BLOCK_OPEN_REGEX = /^\/\*(?:\*(?!\/))?(!?)/;
export const LINE_PROTECTED_REGEX = /^\/\/(!?)/;

// Words after which a `/` starts a regex and a `<` may start JSX.
const beforeExpression = [
  'return',
  'typeof',
  'instanceof',
  'in',
  'of',
  'new',
  'delete',
  'void',
  'throw',
  'case',
  'do',
  'else',
  'yield',
  'await',
  'extends',
  'default',
] as const;

// Keywords whose `(...)` is followed by a statement, so `if (a) /re/` is a regex.
const control = ['if', 'while', 'for', 'with', 'catch', 'switch'] as const;

// Words after which a type continues on the next line.
const typeContinuation = [
  'extends',
  'keyof',
  'typeof',
  'infer',
  'is',
  'as',
  'readonly',
  'unique',
  'asserts',
  'new',
] as const;

const knownWords = [
  ...beforeExpression,
  ...control,
  ...typeContinuation,
  'async',
  'break',
  'class',
  'const',
  'continue',
  'debugger',
  'enum',
  'from',
  'function',
  'implements',
  'import',
  'interface',
  'let',
  'namespace',
  'satisfies',
  'type',
  'var',
] as const;

type KnownWord = (typeof knownWords)[number];
export const OTHER_WORD = '<identifier>';
export type Word = KnownWord | typeof OTHER_WORD;

// Lookahead also probes this set with raw slices of the input.
export const KEYWORDS_BEFORE_EXPRESSION: ReadonlySet<string> = new Set<KnownWord>(beforeExpression);
export const CONTROL_KEYWORDS = new Set<Word | ''>(control);
export const TYPE_CONTINUATION = new Set<Word | ''>(typeContinuation);

// Each bit represents a possible word length for this initial character.
export const WORD_LENGTHS = new Int32Array(128);
for (const word of knownWords) WORD_LENGTHS[word.charCodeAt(0)] |= 1 << word.length;
// Return the literal so V8 can compare internalized strings by pointer in later keyword checks.
export const WORDS: ReadonlyMap<string, KnownWord> = new Map(knownWords.map((word) => [word, word]));

// Keywords after which `{` starts an object literal, not a block.
export const KEYWORDS_BEFORE_OBJECT = new Set<Word>(beforeExpression.filter((w) => w !== 'do' && w !== 'else'));

// A leading /= can also start a regex, so handle it at the slash.
export const ASSIGNMENT_AFTER_NAME = /^(?:[+*%&|^-]|\*\*|&&|\|\||\?\?|<<|>>>?)=/;

// Characters after which a `/` starts a regex inside a look-ahead.
export const REGEX_AFTER = '(,=:[!&|?{};';

// Characters that can continue a type at the start of a line.
export const TYPE_CONTINUATION_CODES = new Uint8Array(128);
for (const ch of '|&.?[>=,)]}') TYPE_CONTINUATION_CODES[ch.charCodeAt(0)] = 1;

export const isUnicodeSpace = (c: number) =>
  c === Char.NoBreakSpace ||
  c === Char.OghamSpaceMark ||
  (c >= Char.EnQuad && c <= Char.HairSpace) ||
  c === Char.LineSeparator ||
  c === Char.ParagraphSeparator ||
  c === Char.NarrowNoBreakSpace ||
  c === Char.MediumMathematicalSpace ||
  c === Char.IdeographicSpace ||
  c === Char.ByteOrderMark;
// ASCII identifier characters: 1 = start, 2 = part only (digits)
export const ID_CODES = new Uint8Array(128);
for (let c = 0; c < 128; c++) {
  if (
    (c >= Char.LowerA && c <= Char.LowerZ) ||
    (c >= Char.UpperA && c <= Char.UpperZ) ||
    c === Char.Underscore ||
    c === Char.Dollar
  )
    ID_CODES[c] = 1;
  else if (c >= Char.Digit0 && c <= Char.Digit9) ID_CODES[c] = 2;
}
export const isIdStart = (c: number) => (c < 128 ? ID_CODES[c] === 1 : c === c && !isUnicodeSpace(c));
export const isIdPart = (c: number) => (c < 128 ? ID_CODES[c] !== 0 : c === c && !isUnicodeSpace(c));
export const isLineTerminator = (c: number) =>
  c === Char.LineFeed || c === Char.CarriageReturn || c === Char.LineSeparator || c === Char.ParagraphSeparator;
export const isSpace = (c: number) =>
  c === Char.Space ||
  c === Char.Tab ||
  c === Char.LineFeed ||
  c === Char.CarriageReturn ||
  c === Char.VerticalTab ||
  c === Char.FormFeed;

// Only revisit slashes whose preceding token leaves room for another reading.
export const AMBIGUOUS_WORDS = new Set([...KEYWORDS_BEFORE_EXPRESSION, ...TYPE_CONTINUATION, 'abstract', 'satisfies']);

export const FIRST_LINE_BREAK = /\r\n|[\n\r\u2028\u2029]/;
export const LINE_BREAKS_REGEX = new RegExp(FIRST_LINE_BREAK.source, 'g');
