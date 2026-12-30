import { AMBIGUOUS_WORDS, Char, isIdPart, isLineTerminator, isSpace, isUnicodeSpace } from './chars.js';
import type { ScanMetadata, Slashes } from './types.js';

export const ambiguousSlash = (input: string, pos: number, regex: boolean) => {
  let k = pos - 1;
  while (k >= 0 && (isSpace(input.charCodeAt(k)) || isUnicodeSpace(input.charCodeAt(k)))) {
    if (isLineTerminator(input.charCodeAt(k))) return true;
    k--;
  }
  if (k < 0) return !regex;
  const c = input[k];
  if (regex) {
    if ((c === '+' || c === '-') && input[k - 1] === c) return true;
    return !'(,=:[&|?;{+-*%~^'.includes(c);
  }
  if (c === ')' || c === ']' || c === '"' || c === "'" || c === '`') return false;
  if (!isIdPart(input.charCodeAt(k))) return true;
  const end = k + 1;
  while (isIdPart(input.charCodeAt(k))) k--;
  return input[k] !== '.' && AMBIGUOUS_WORDS.has(input.slice(k + 1, end));
};

// A misread JSX child may be on a different line from either tag.
// Look back only through the scheme suffix, keeping long uncertain runs.
const followsScheme = (input: string, pos: number) => {
  if (input[pos - 1] !== ':' || input[pos + 1] !== '/' || pos + 2 >= input.length || /\s/.test(input[pos + 2]))
    return false;
  for (let k = pos - 2; k >= 0; k--) {
    if (/[A-Za-z]/.test(input[k])) return true;
    if (!/[0-9_+.-]/.test(input[k])) return false;
    if (pos - k >= 64) return true;
  }
  return false;
};

// Filter only after scanning: even a discarded range can affect later tokens.
export const filterComments = (
  input: string,
  ranges: number[],
  slashes: Slashes,
  jsx: boolean,
  metadata?: ScanMetadata,
) => {
  if (metadata && metadata.captureCandidates) metadata.candidates = ranges.slice();
  if (!ranges.length) return ranges;
  let start = 0;
  let end = -1;
  let budget = 0;
  let closingTag = -1;
  let next = 0;
  let write = 0;

  const uncertain = (pos: number) => {
    if (followsScheme(input, pos)) return true;
    if (!jsx && !slashes.length) return false;
    if (pos > end) {
      start = end = pos;
      while (start && !isLineTerminator(input.charCodeAt(start - 1))) start--;
      while (end < input.length && !isLineTerminator(input.charCodeAt(end))) end++;
      // Allow several overlapping probes on ordinary lines. Sixteen full
      // passes leave room for nested expressions while bounding minified input.
      budget = 16 * (end - start);
      if (jsx) closingTag = input.slice(pos, end).lastIndexOf('</') + pos;
    }
    if (budget < 0) return true;
    if (closingTag > pos) {
      // JSX text can contain comment markers. A brace enters JS again.
      budget -= pos - start;
      if (budget < 0 || /<(?:[A-Za-z][^<>]*)?>[^<>{]*$/.test(input.slice(start, pos))) return true;
    }
    while (next < slashes.length && (slashes[next] as number) < pos) next += 2;
    for (let n = next - 2; n >= 0 && (slashes[n] as number) >= start; n -= 2) {
      const slash = slashes[n] as number;
      if (slashes[n + 1]) {
        // Read a presumed regex as division. Is the marker inside a string?
        let quote = 0;
        for (let k = slash + 1; k < pos; k++) {
          if (--budget < 0) return true;
          const c = input.charCodeAt(k);
          if (!quote) {
            if (c === Char.DoubleQuote || c === Char.SingleQuote || c === Char.Backtick) quote = c;
          } else if (c === Char.Backslash) k++;
          else if (c === quote) quote = 0;
        }
        if (quote) return true;
      } else {
        // Could a regex starting at a presumed division reach the marker?
        let inClass = false;
        for (let k = slash + 1; k < end; k++) {
          if (--budget < 0) return true;
          const c = input.charCodeAt(k);
          if (c === Char.Backslash) k++;
          else if (c === Char.BracketOpen) inClass = true;
          else if (c === Char.BracketClose) inClass = false;
          else if (c === Char.Slash && !inClass) {
            if (k >= pos) return true;
            break;
          }
        }
      }
    }
    return false;
  };

  for (let r = 0; r < ranges.length; r += 2) {
    if (uncertain(ranges[r])) {
      if (metadata) {
        if (!metadata.kept) metadata.kept = [];
        metadata.kept.push(ranges[r]);
      }
      continue;
    }
    ranges[write++] = ranges[r];
    ranges[write++] = ranges[r + 1];
  }
  ranges.length = write;
  return ranges;
};
