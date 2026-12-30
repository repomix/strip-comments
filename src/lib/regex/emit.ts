import type { StripOptions } from '../../../index.js';
import { compile } from '../compile.js';
import { lastMarker } from '../search.js';
import type { Profile } from './profile.js';
import { isWord, Kind, tokenize } from './tokens.js';
import { buildTree } from './tree.js';

function breaks(input: string, start: number, end: number) {
  // Bound each search so adjacent blocks never rescan the rest of the line.
  const comment = input.slice(start, end);
  let count = 0;
  for (let i = comment.indexOf('\n'); i !== -1; i = comment.indexOf('\n', i + 1)) count++;
  return '\n'.repeat(count);
}

export function emit(input: string, profile: Profile, options: StripOptions) {
  if (options.first || options.keepProtected || options.safe)
    return compile(buildTree(input, profile, options), options);
  const end = !profile.scan && profile.markers ? lastMarker(input, profile.markers) + 1 : input.length;
  const tokens = tokenize(input, profile, options, false, end);
  if (!tokens.length) return input;
  const preserve = options.preserveNewlines === true;
  let output = '';
  let last = 0;
  let depth = 0;
  let wordBefore = false;
  for (let i = 0; i < tokens.length; i += 3) {
    const kind = tokens[i],
      start = tokens[i + 1],
      end = tokens[i + 2];
    if (kind === Kind.Close) {
      if (--depth > 0) continue;
      const lines = preserve ? breaks(input, last, end) : '';
      if (lines) {
        output += lines;
        wordBefore = false;
      } else if (wordBefore && isWord(input.charCodeAt(end))) output += ' ';
      last = end;
    } else {
      if (kind === Kind.Open && depth++ > 0) continue;
      // Carry the left boundary across adjacent removed blocks.
      if (profile.separateWords && start > last) wordBefore = isWord(input.charCodeAt(start - 1));
      output += input.slice(last, start);
      if (preserve && profile.multilineLine) output += breaks(input, start, end);
      last = kind === Kind.Open ? start : end;
    }
  }
  if (!depth) return output + input.slice(last);
  return preserve ? output + breaks(input, last, input.length) : output;
}
