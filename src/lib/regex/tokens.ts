import { isWord, Kind, mark } from '../comments.js';
import { Char } from '../scanner/chars.js';
import { MASK, type Profile } from './profile.js';
import { strings as literals, skipString } from './strings.js';
import { lineComment } from './url.js';

// biome-ignore lint/suspicious/noControlCharactersInRegex: The legacy [^\1] excludes the character U+0001.
const QUOTED = /(['"`])(?:\\\1|[^\x01])+?\1/y;

// For custom patterns only the first capture determines protection.
function markedKind(input: string, start: number, pattern: RegExp, kind: Kind) {
  pattern.lastIndex = start;
  return mark(kind, pattern.exec(input)?.[1]);
}

// Recognize both kinds so a retained comment cannot expose or hide a marker.
export function tokenize(input: string, profile: Profile, outerEnd = input.length): number[] {
  const { blockReader } = profile;
  if (!blockReader || !input.includes(blockReader.open)) return table(input, profile, outerEnd);
  // Read line comments in the gaps, including the tail after any doubtful
  // block. Quotes or dashes inside retained blocks cannot affect the table.
  const blocks = blockReader.scan(input);
  const { line: marker, open, closingLine } = blockReader;
  const lineProfile = { ...profile, open: undefined };
  const gapProfile = { ...lineProfile, strings: blockReader.strings };
  // A quote inside a block can change the meaning of a later --. In
  // that case only trust line starts also seen in the unmasked source.
  const original =
    input.includes(marker) && blocks.some(({ start, end }) => /['"`]/.test(input.slice(start, end)))
      ? table(input, lineProfile, outerEnd)
      : undefined;
  let index = 0;
  const found: number[] = [];
  let last = 0;
  function lines(end: number) {
    const gap = input.slice(last, end);
    const limit = gap.lastIndexOf(marker) + 1;
    if (!limit) return;
    const ranges = table(gap, gapProfile, limit);
    const opener = gap.indexOf(open);
    for (let i = 0; i < ranges.length; i += 3) {
      // Never let a line erase a possible closing delimiter in a retained
      // block. An opener in the line comment itself does not count.
      const at = ranges[i + 1];
      if (opener >= 0 && opener < at && closingLine.test(gap.slice(at, ranges[i + 2]))) continue;
      const start = last + at;
      if (original) {
        while (index < original.length && original[index + 1] < start) index += 3;
        if (original[index + 1] !== start) continue;
      }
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

function table(input: string, profile: Profile, outerEnd: number) {
  const { open, close, line, lineStart, triple, nested, strings, longBrackets } = profile;
  const found: number[] = [];
  // Leave the interpreter directive as text and let the tokenizer handle its newline.
  const offset = profile.hashbang ? (/^\uFEFF?#![^\r\n]*/.exec(input)?.[0].length ?? 0) : 0;
  if (profile.scan) {
    if (profile.markers?.some((marker) => input.includes(marker))) profile.scan(input, offset, found);
    return found;
  }
  const len = input.length;
  // A block may extend past the last opener. Restore this bound when it closes.
  let end = outerEnd;
  const text = input.slice(0, end);
  let special = profile.text;
  let depth = 0;
  let blockKind: number = Kind.Block;
  let blockStart = 0;
  const { markup, rawText: raw } = profile;
  const firstTag = markup ? input.indexOf(markup.start, offset) : -1;
  // Without an opening tag, treat the input as a code snippet.
  let pos = Math.max(offset, firstTag);
  let delimiter = '';
  let lastQuasiquote: number | undefined;
  let atLineStart = true;
  const docstring = profile.isDocstring;
  let brackets = 0;
  let continued = false;
  while (pos < end) {
    const from = pos;
    if (!special.chars[input.charCodeAt(pos) & MASK]) {
      special.next.lastIndex = pos + 1;
      if (!special.next.test(depth ? input : text)) break;
      pos = special.next.lastIndex - 1;
    }
    const c = input.charCodeAt(pos);
    // Brackets in strings and comments never reach this branch.
    if (docstring && depth === 0) {
      if (c === Char.ParenOpen || c === Char.BracketOpen || c === Char.BraceOpen) {
        brackets++;
        atLineStart = false;
        pos++;
        continue;
      }
      if (c === Char.ParenClose || c === Char.BracketClose || c === Char.BraceClose) {
        if (brackets > 0) brackets--;
        atLineStart = false;
        pos++;
        continue;
      }
    }
    if (lineStart && atLineStart && pos > from && /\S/.test(input.slice(from, pos))) atLineStart = false;
    // Custom patterns can match arbitrary characters. Ignore table collisions.
    if (profile.legacy && !profile.legacy.has(input[pos])) {
      if (lineStart && atLineStart && /\S/.test(input[pos])) atLineStart = false;
      pos++;
      continue;
    }
    if (c === Char.LineFeed) {
      pos++;
      atLineStart = !continued;
      continued = false;
      continue;
    }
    if (c === Char.CarriageReturn) {
      // Consume the entire run even if there is no following LF.
      let k = pos + 1;
      while (input.charCodeAt(k) === Char.CarriageReturn) k++;
      if (input.charCodeAt(k) === Char.LineFeed) {
        k++;
        atLineStart = !continued;
        continued = false;
      }
      pos = k;
      continue;
    }

    if (raw && !depth && (c === Char.LessThan || c === Char.Backslash)) {
      raw.section.lastIndex = c === Char.Backslash ? pos + 1 : pos;
      if (raw.section.test(input)) {
        pos = raw.section.lastIndex;
        continue;
      }
    }

    // Backslash escapes use the same line terminator exclusions as /\\./.
    if (c === Char.Backslash && profile.escapeOutside && (depth === 0 || triple)) {
      const n = input.charCodeAt(pos + 1);
      if (docstring && depth === 0 && (n === Char.LineFeed || n === Char.CarriageReturn)) continued = true;
      if (
        pos + 1 < len &&
        n !== Char.LineFeed &&
        n !== Char.CarriageReturn &&
        n !== Char.LineSeparator &&
        n !== Char.ParagraphSeparator
      ) {
        pos += 2;
        atLineStart = false;
        continue;
      }
    } else if (strings) {
      if (depth === 0) {
        if (markup && firstTag !== -1 && input.startsWith(markup.end, pos)) {
          const next = input.indexOf(markup.start, pos + markup.end.length);
          if (next === -1) break;
          pos = next;
          continue;
        }
        // A compact list comprehension also starts with [x|. Bound the probe
        // once so repeated openers without a closing |] remain linear.
        if (c === Char.BracketOpen && strings === literals.haskell) {
          lastQuasiquote ??= input.lastIndexOf('|]');
          if (pos > lastQuasiquote) {
            pos++;
            continue;
          }
        }
        const at = skipString(input, pos, strings, profile);
        if (at !== -1 && !(atLineStart && brackets === 0 && docstring?.(input, pos, at))) {
          pos = at;
          atLineStart = false;
          continue;
        }
      }
    } else if (depth === 0 && (c === Char.DoubleQuote || c === Char.SingleQuote || c === Char.Backtick)) {
      if (triple && (input.startsWith('"""', pos) || input.startsWith("'''", pos))) {
        if (lineStart && !atLineStart) {
          const at = input.indexOf(input.slice(pos, pos + 3), pos + 3);
          if (at !== -1) {
            pos = at + 3;
            continue;
          }
        }
      } else if (pos === 0 || !isWord(input.charCodeAt(pos - 1))) {
        QUOTED.lastIndex = pos;
        if (QUOTED.test(input)) {
          // A quote in character data can pair with one inside a raw section.
          const start = raw ? input.slice(pos, QUOTED.lastIndex).search(raw.open) : -1;
          if (start >= 0) {
            pos += start;
            continue;
          }
          pos = QUOTED.lastIndex;
          atLineStart = false;
          continue;
        }
      }
    }

    // Beyond the supported Lua levels, keep the remaining input as text.
    if (
      longBrackets === '--' &&
      !depth &&
      (c === Char.BracketOpen || input.startsWith('--[', pos)) &&
      /^(?:--)?\[={17,}\[/.test(input.slice(pos))
    )
      break;
    if (open && (!lineStart || atLineStart) && (nested || depth === 0)) {
      open.lastIndex = pos;
      if (open.test(input)) {
        if (depth++ === 0) {
          // The outermost block decides for the comments nested in it.
          // Built-in openers consume the optional ! as their last character.
          blockKind = profile.legacy
            ? markedKind(input, pos, open, Kind.Block)
            : mark(Kind.Block, input[open.lastIndex - 1]);
          blockStart = pos;
          if (longBrackets) {
            const start = pos + longBrackets.length + 1;
            const level = input.slice(start, input.indexOf('[', start));
            delimiter = `]${level}]`;
          }
          if (triple) delimiter = input.slice(pos, open.lastIndex);
          end = len;
          special = profile.block;
        }
        pos = open.lastIndex;
        continue;
      }
    }
    if (close && depth !== 0 && (!delimiter || input.startsWith(delimiter, pos))) {
      close.lastIndex = pos;
      if (close.test(input)) {
        if (--depth === 0) {
          found.push(blockKind, blockStart, close.lastIndex);
          special = profile.text;
          end = outerEnd;
        }
        pos = close.lastIndex;
        continue;
      }
    }

    if (line && depth === 0) {
      line.lastIndex = pos;
      if (line.test(input)) {
        const lineEnd = line.lastIndex;
        if (profile.customProperties && strings) lineComment(input, pos, lineEnd, strings, found);
        else if (profile.legacy) found.push(markedKind(input, pos, line, Kind.Line), pos, lineEnd);
        else {
          // A built-in line mark immediately follows # or // (HCL accepts both).
          const kind = profile.protectedLines ? mark(Kind.Line, input[pos + (c === Char.Hash ? 1 : 2)]) : Kind.Line;
          found.push(kind, pos, lineEnd);
        }
        pos = lineEnd;
        continue;
      }
    }
    if (lineStart && atLineStart && !/\s/.test(input[pos])) atLineStart = false;
    pos++;
  }
  if (depth) found.push(blockKind, blockStart, len);
  return found;
}
