import { Char, ID_CODES, isIdPart, isSpace } from './chars.js';
import { ambiguousSlash } from './filter.js';
import { blockComment, lineComment } from './literals.js';
import { identifierEnd, skipTrivia } from './lookahead.js';
import { expectExpression, type State } from './state.js';

// A regex literal must close on the same line. If it does not, treat
// the `/` as division.
// Positions (and class state) from which a scan already failed are
// remembered, so repeated failures on one line stay linear.
const scanRegex = (s: State, mark: boolean) => {
  let j = s.i + 1;
  let inClass = false;
  while (j < s.len) {
    const d = s.input.charCodeAt(j);
    if (d === Char.LineFeed || d === Char.CarriageReturn) return -1;
    const bit = inClass ? 2 : 1;
    if (s.regexDead !== null && s.regexDead[j] & bit) return -1;
    if (mark) (s.regexDead as Uint8Array)[j] |= bit;
    // Skip the escaped character, treating CRLF as one, as in strings.
    if (d === Char.Backslash)
      j += s.input.charCodeAt(j + 1) === Char.CarriageReturn && s.input.charCodeAt(j + 2) === Char.LineFeed ? 2 : 1;
    else if (d === Char.BracketOpen) inClass = true;
    else if (d === Char.BracketClose) inClass = false;
    else if (d === Char.Slash && !inClass) return j;
    j++;
  }
  return -1;
};

// Probe only at top level without a known await binding. Check
// what follows the apparent regex before using clues inside it,
// since even /a+;[//]"/ is a valid regex.
const probeAwait = (s: State, j: number, n: number) => {
  const next = s.input.charCodeAt(j + 1);
  let first = s.i + 1;
  while (first < j && isSpace(s.input.charCodeAt(first))) first++;
  // The apparent closing slash can be inside 'src/foo/*', or
  // start a regex operand or a trailing block comment.
  const flagsEnd = identifierEnd(s, j + 1);
  const marker = s.input.startsWith('/*', flagsEnd) || next === Char.Asterisk || next === Char.Slash;
  if (
    /[^dgimsuvy]/.test(s.input.slice(j + 1, flagsEnd)) ||
    (marker && /^[^;[\\]*;[^'"`]*['"`]/.test(s.input.slice(first, j))) ||
    (first === j && next === Char.BracketOpen) ||
    (n === Char.Equals && ID_CODES[s.input.charCodeAt(skipTrivia(s, j + 1))] === 2)
  ) {
    j = -1;
  } else if (next === Char.Asterisk) {
    const slash = s.input.indexOf('/', j + 2);
    if (slash > j + 2 && s.input.charCodeAt(slash - 1) === Char.Asterisk) {
      // In a module /a/*b*/c/ is a product of two regexes and b.
      const after = skipTrivia(s, slash + 1);
      if (after === s.len || ';,)]}'.includes(s.input[after])) j = -1;
    }
  }
  return j;
};

export const scanSlash = (
  s: State,
  wasDot: boolean,
  wasDeclaring: boolean,
  wasImporting: boolean,
  wasBinding: boolean,
  wasComma: boolean,
) => {
  const n = s.input.charCodeAt(s.i + 1);
  if (n === Char.Slash || n === Char.Asterisk) {
    if (n === Char.Slash) lineComment(s);
    else blockComment(s);
    // `a. /* c */ default`: a comment changes nothing
    s.afterDot = wasDot;
    s.declaring = wasDeclaring;
    s.importing = wasImporting;
    s.binding = wasBinding;
    s.afterComma = wasComma;
    return;
  }
  // a type alias cannot continue with `/`: `type T = string\n/re/` is a new statement
  if (s.typeAlias === s.depth || s.typeAnnotation === s.depth) {
    s.typeAlias = -1;
    s.typeAnnotation = -1;
    s.regexAllowed = true;
  }
  if (s.regexAllowed) {
    let j = scanRegex(s, false);
    const closed = j >= 0;
    if (!closed) {
      // mark the failed path, so a later scan that joins it stops at once
      if (s.regexDead === null) s.regexDead = new Uint8Array(s.len);
      scanRegex(s, true);
    }
    if (s.lastWord === 'await' && !s.scope && !s.scriptAwait) {
      if (closed) j = probeAwait(s, j, n);
      // Remember the script reading so rejected regex probes cannot
      // repeatedly scan the same suffix. A leading /= may be a regex.
      if (j < 0) s.scriptAwait = true;
    }
    if (j >= 0) {
      if (ambiguousSlash(s.input, s.i, true)) s.slashes.push(s.i, true);
      s.i = j + 1;
      while (s.i < s.len && isIdPart(s.input.charCodeAt(s.i))) s.i++; // flags
      s.regexAllowed = false;
      s.lastWord = '';
      return;
    }
  }
  if (ambiguousSlash(s.input, s.i, false)) s.slashes.push(s.i, false);
  s.i++;
  expectExpression(s);
};
