import type { StripOptions } from '../../../index.js';
import { lastMarker } from '../search.js';
import type { Profile } from './profile.js';
import { isWord, Kind, tokenize } from './tokens.js';

// The line breaks of a removed comment, as they were.
function breaks(input: string, start: number, end: number) {
  // Bound each search so adjacent blocks never rescan the rest of the line.
  const comment = input.slice(start, end);
  if (comment.includes('\r')) return comment.match(/\r\n?|\n/g)?.join('') ?? '';
  let count = 0;
  for (let i = comment.indexOf('\n'); i !== -1; i = comment.indexOf('\n', i + 1)) count++;
  return '\n'.repeat(count);
}

export function emit(input: string, profile: Profile, options: StripOptions) {
  const end = !profile.scan && profile.markers ? lastMarker(input, profile.markers) + 1 : input.length;
  const tokens = tokenize(input, profile, options, end);
  if (!tokens.length) return input;
  const preserve = options.preserveNewlines === true;
  // Continued Makefile comments historically accept truthy preserveNewlines
  // when first or protection is requested. Blocks always require true.
  const preserveLine =
    profile.multilineLine &&
    (options.first || options.safe || options.keepProtected ? options.preserveNewlines : preserve);
  let output = '';
  let last = 0;
  let wordBefore = false;
  for (let i = 0; i < tokens.length; i += 3) {
    const kind = tokens[i],
      start = tokens[i + 1],
      end = tokens[i + 2];
    // Carry the left boundary across adjacent removed blocks.
    if (profile.separateWords && start > last) wordBefore = isWord(input.charCodeAt(start - 1));
    output += input.slice(last, start);
    if (kind === Kind.Block) {
      const lines = preserve ? breaks(input, start, end) : '';
      if (lines) {
        output += lines;
        wordBefore = false;
      } else if (wordBefore && isWord(input.charCodeAt(end))) output += ' ';
    } else if (preserveLine) output += breaks(input, start, end);
    last = end;
    if (options.first) break;
  }
  return output + input.slice(last);
}
