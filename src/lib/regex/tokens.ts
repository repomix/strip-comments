import { hashbangEnd, Kind, mark } from '../comments.js';
import { Char } from '../scanner/chars.js';
import { MASK, type Profile } from './profile.js';
import { strings as literals, ocamlReader, skipString } from './strings.js';
import { lineComment } from './url.js';

// Recognize both kinds so a retained comment cannot expose or hide a marker.
export function tokenize(input: string, profile: Profile, outerEnd = input.length): number[] {
  if (profile.tokenize) return profile.tokenize(input, profile, outerEnd, table);
  return table(input, profile, outerEnd);
}

function table(input: string, profile: Profile, outerEnd: number, plainFrom = input.length) {
  const { open, close, line, nested, strings, longBrackets } = profile;
  const found: number[] = [];
  const offset = profile.hashbang ? hashbangEnd(input) : 0;
  if (profile.scan) {
    if (profile.markers.some((marker) => input.includes(marker))) profile.scan(input, offset, found);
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
  const { markup } = profile;
  const firstTag = markup ? input.indexOf(markup.start, offset) : -1;
  // Without an opening tag, treat the input as a code snippet.
  let pos = Math.max(offset, firstTag);
  let delimiter = '';
  let lastQuasiquote: number | undefined;
  const ocaml = strings === literals.ocaml ? ocamlReader(input) : undefined;
  while (pos < end) {
    if (!special.chars[input.charCodeAt(pos) & MASK]) {
      special.next.lastIndex = pos + 1;
      if (!special.next.test(depth ? input : text)) break;
      pos = special.next.lastIndex - 1;
    }
    const c = input.charCodeAt(pos);
    // Backslash escapes use the same line terminator exclusions as /\\./.
    if (c === Char.Backslash && profile.escapeOutside && depth === 0) {
      const n = input.charCodeAt(pos + 1);
      if (
        pos + 1 < len &&
        n !== Char.LineFeed &&
        n !== Char.CarriageReturn &&
        n !== Char.LineSeparator &&
        n !== Char.ParagraphSeparator
      ) {
        pos += 2;
        continue;
      }
    } else if (strings && (depth === 0 || (ocaml && pos < plainFrom))) {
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
      const at = ocaml ? ocaml(pos, depth) : skipString(input, pos, strings, profile);
      if (at !== -1) {
        pos = at;
        continue;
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
    // Delphi code uses (*) at both ends of a disabled block. Inside
    // such a block the star belongs to the closing delimiter.
    if (depth && strings === literals.pascal && input.startsWith('(*)', pos)) pos++;
    if (open && (nested || depth === 0)) {
      open.lastIndex = pos;
      if (open.test(input)) {
        if (depth++ === 0) {
          // The outermost block decides for the comments nested in it.
          // Built-in openers consume the optional ! as their last character.
          blockKind = mark(Kind.Block, input[open.lastIndex - 1]);
          blockStart = pos;
          if (longBrackets) {
            const start = pos + longBrackets.length + 1;
            const level = input.slice(start, input.indexOf('[', start));
            delimiter = `]${level}]`;
          }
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
        else {
          // A built-in line mark immediately follows # or // (HCL accepts both).
          const kind = profile.protectedLines ? mark(Kind.Line, input[pos + (c === Char.Hash ? 1 : 2)]) : Kind.Line;
          found.push(kind, pos, lineEnd);
        }
        pos = lineEnd;
        continue;
      }
    }
    pos++;
  }
  // A stray quote can pair with the next declaration's string and hide *).
  // If the block never ended, retry once with plain nested comments from here.
  if (depth && ocaml && plainFrom === len && input.includes('*)', blockStart + 2)) {
    return table(input, profile, outerEnd, blockStart);
  }
  if (depth) found.push(blockKind, blockStart, len);
  return found;
}
