import type { StripOptions } from '../../..';
import { Char } from '../scanner/chars';
import { MASK, type Profile } from './profile';
import { strings as literals, skipString } from './strings';

// biome-ignore lint/suspicious/noControlCharactersInRegex: The legacy [^\1] excludes the character U+0001.
export const QUOTED = /(['"`])((?:\\\1|[^\x01])+?)(\1)/y;

// biome-ignore lint/suspicious/noConstEnum: Inline token kinds with tsc.
export const enum Kind {
  Text,
  Newline,
  Open,
  Close,
  Line,
}

export const isWord = (c: number) =>
  (c >= Char.LowerA && c <= Char.LowerZ) ||
  (c >= Char.UpperA && c <= Char.UpperZ) ||
  (c >= Char.Digit0 && c <= Char.Digit9) ||
  c === Char.Underscore;

// Flat [kind, start, end, ...]. Text and Newline only with `tree`; the rest of the input is plain text.
export function tokenize(input: string, profile: Profile, options: StripOptions, tree: boolean) {
  const { open, close, line, lineStart, triple, nested, strings, longBrackets } = profile;
  const opaque = profile.opaqueComments;
  const ruby = profile.ruby;
  const plain = tree ? profile.plainTree : profile.plain;
  const outer = plain && !profile.probe?.test(input) ? plain : tree ? profile.textTree : profile.text;
  const inner = tree ? profile.blockTree : profile.block;
  const tokens: number[] = [];
  // Leave the interpreter directive as text and let the tokenizer handle its newline.
  const offset = profile.hashbang ? (/^\uFEFF?#![^\r\n]*/.exec(input)?.[0].length ?? 0) : 0;
  // Dedicated line scanners feed the same emitter and CST as regex matches.
  if (profile.scan) {
    let last = 0;
    function newlines(end: number) {
      if (!tree) return;
      while (last < end) {
        const start = last;
        while (input[last] === '\r') last++;
        if (input[last] === '\n') tokens.push(Kind.Newline, start, last + 1);
        last++;
      }
    }
    if ((options.line || (options.block && open)) && profile.markers?.some((marker) => input.includes(marker))) {
      profile.scan(input, offset, (start, end, openEnd, closeStart) => {
        if (openEnd !== undefined && closeStart !== undefined) {
          if (!options.block) return;
          newlines(start);
          tokens.push(Kind.Open, start, openEnd);
          last = openEnd;
          newlines(closeStart);
          tokens.push(Kind.Close, closeStart, end);
        } else {
          if (!options.line) return;
          newlines(start);
          tokens.push(Kind.Line, start, end);
        }
        last = end;
      });
    }
    newlines(input.length);
    return tokens;
  }
  const len = input.length;
  let end = len;
  if (!tree && profile.markers) {
    end = 0;
    for (const m of profile.markers) end = Math.max(end, input.lastIndexOf(m) + 1);
  }
  // A block may extend past the last opener. Restore this bound when it closes.
  const outerEnd = end;
  let special = outer;
  let depth = 0;
  const { markup, rawText: raw } = profile;
  const firstTag = markup ? input.indexOf(markup.start, offset) : -1;
  // Without an opening tag, treat the input as a code snippet.
  let pos = Math.max(offset, firstTag);
  let delimiter = '';
  let lastQuasiquote: number | undefined;
  let atLineStart = true;
  const docstring = options.block ? profile.isDocstring : undefined;
  let brackets = 0;
  let continued = false;
  while (pos < end) {
    const from = pos;
    while (pos < end && special[input.charCodeAt(pos) & MASK] === 0) pos++;
    if (pos >= end) break;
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
      if (tree) tokens.push(Kind.Newline, pos, pos + 1);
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
        if (tree) tokens.push(Kind.Newline, pos, k);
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
        if (tree) tokens.push(Kind.Text, pos, pos + 2);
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
        // Only look back into unconsumed text, never an escaped question mark.
        const rubyHash = ruby && c === Char.Hash;
        const start =
          ruby &&
          pos > from &&
          input[pos - 1] === '?' &&
          (rubyHash || c === Char.Slash || c === Char.DoubleQuote || c === Char.SingleQuote || c === Char.Backtick)
            ? pos - 1
            : pos;
        const character = start < pos ? skipString(input, start, strings, profile) : -1;
        const at = character !== -1 || rubyHash ? character : skipString(input, pos, strings, profile);
        if (at !== -1 && !(atLineStart && brackets === 0 && docstring?.(input, pos, at))) {
          if (tree) tokens.push(Kind.Text, pos, at);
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
          if (tree) tokens.push(Kind.Text, pos, QUOTED.lastIndex);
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
    if (options.block || opaque) {
      if (open && (!lineStart || atLineStart) && (nested || depth === 0)) {
        open.lastIndex = pos;
        if (open.test(input)) {
          if (options.block) tokens.push(Kind.Open, pos, open.lastIndex);
          if (depth++ === 0) {
            if (longBrackets) {
              const start = pos + longBrackets.length + 1;
              const level = input.slice(start, input.indexOf('[', start));
              delimiter = `]${level}]`;
            }
            if (triple) delimiter = input.slice(pos, open.lastIndex);
            end = len;
            special = inner;
          }
          pos = open.lastIndex;
          continue;
        }
      }
      if (close && depth !== 0 && (!delimiter || input.startsWith(delimiter, pos))) {
        close.lastIndex = pos;
        if (close.test(input)) {
          if (options.block) tokens.push(Kind.Close, pos, close.lastIndex);
          if (--depth === 0) {
            special = outer;
            end = outerEnd;
          }
          pos = close.lastIndex;
          continue;
        }
      }
    }

    if (line && depth === 0 && (options.line || docstring || opaque)) {
      line.lastIndex = pos;
      if (line.test(input)) {
        if (options.line) tokens.push(Kind.Line, pos, line.lastIndex);
        pos = line.lastIndex;
        continue;
      }
    }
    if (lineStart && atLineStart && !/\s/.test(input[pos])) atLineStart = false;
    pos++;
  }
  // Indented Sass allows an open comment without a closing delimiter.
  // Drop just the unmatched opener. Leave newlines in the parse tree.
  if (depth && strings === literals.sass) {
    let i = tokens.length - 3;
    while (i >= 0 && tokens[i] !== Kind.Open) i -= 3;
    if (i >= 0) tokens.splice(i, 3);
  }
  return tokens;
}
