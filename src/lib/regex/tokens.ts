import type { StripOptions } from '../../../index.js';
import { Char } from '../scanner/chars.js';
import { MASK, type Profile } from './profile.js';
import { strings as literals, skipString } from './strings.js';

// biome-ignore lint/suspicious/noControlCharactersInRegex: The legacy [^\1] excludes the character U+0001.
const QUOTED = /(['"`])(?:\\\1|[^\x01])+?\1/y;

// biome-ignore lint/suspicious/noConstEnum: Inline token kinds with tsc.
export const enum Kind {
  Block,
  Line,
}

export const isWord = (c: number) =>
  (c >= Char.LowerA && c <= Char.LowerZ) ||
  (c >= Char.UpperA && c <= Char.UpperZ) ||
  (c >= Char.Digit0 && c <= Char.Digit9) ||
  c === Char.Underscore;

// Only a ! in the first capture protects a comment. Some languages treat it as text.
function protectedAt(input: string, start: number, pattern?: RegExp) {
  if (!pattern) return false;
  pattern.lastIndex = start;
  return pattern.exec(input)?.[1] === '!';
}

// Flat [kind, start, end, ...] ranges for the selected comments, without overlaps.
export function tokenize(input: string, profile: Profile, options: StripOptions, outerEnd = input.length) {
  const { open, close, line, lineStart, triple, nested, strings, longBrackets } = profile;
  const keep = options.safe === true || options.keepProtected === true;
  const preserve = options.preserveNewlines === true;
  const protectBlocks = keep && (!preserve || options.first || profile.respectBlockOptions);
  const tokens: number[] = [];
  // Leave the interpreter directive as text and let the tokenizer handle its newline.
  const offset = profile.hashbang ? (/^\uFEFF?#![^\r\n]*/.exec(input)?.[0].length ?? 0) : 0;
  if (profile.scan) {
    if ((options.line || (options.block && open)) && profile.markers?.some((marker) => input.includes(marker))) {
      profile.scan(input, offset, (start, end, block) => {
        if (block) {
          if (options.block && !(protectBlocks && protectedAt(input, start, open))) tokens.push(Kind.Block, start, end);
        } else if (options.line && !(keep && protectedAt(input, start, line))) tokens.push(Kind.Line, start, end);
      });
    }
    return tokens;
  }
  const len = input.length;
  // A block may extend past the last opener. Restore this bound when it closes.
  let end = outerEnd;
  const text = input.slice(0, end);
  let special = profile.text;
  let depth = 0;
  let removeDepth = -1;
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
    // Recognize both kinds so a retained comment cannot expose or hide a marker.
    // Only emit tokens for the requested kinds.
    if (open && (!lineStart || atLineStart) && (nested || depth === 0)) {
      open.lastIndex = pos;
      if (open.test(input)) {
        // A kept block can contain a removable block. Only first with
        // preserveNewlines skips the whole protected block, including its children.
        if (
          options.block &&
          removeDepth < 0 &&
          !(depth && options.first && preserve) &&
          !(protectBlocks && protectedAt(input, pos, open))
        ) {
          removeDepth = depth;
          blockStart = pos;
        }
        if (depth++ === 0) {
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
        if (--depth === removeDepth) {
          tokens.push(Kind.Block, blockStart, close.lastIndex);
          removeDepth = -1;
        }
        if (depth === 0) {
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
        if (options.line && !(keep && protectedAt(input, pos, line))) tokens.push(Kind.Line, pos, line.lastIndex);
        pos = line.lastIndex;
        continue;
      }
    }
    if (lineStart && atLineStart && !/\s/.test(input[pos])) atLineStart = false;
    pos++;
  }
  if (removeDepth >= 0) tokens.push(Kind.Block, blockStart, len);
  return tokens;
}
