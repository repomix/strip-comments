import type { StripOptions } from '../../..';

import compile = require('../compile');

import { Char } from '../scanner/chars';
import type { Profile } from './profile';
import { Kind, tokenize } from './tokens';
import { buildTree } from './tree';

function breaks(input: string, start: number, end: number) {
  let count = 0;
  for (let i = start; i < end; i++) if (input.charCodeAt(i) === Char.LineFeed) count++;
  return '\n'.repeat(count);
}

export function emit(input: string, profile: Profile, options: StripOptions) {
  if (options.first || options.keepProtected || options.safe)
    return compile(buildTree(input, profile, options), options);
  const tokens = tokenize(input, profile, options, false);
  if (!tokens.length) return input;
  const preserve = options.preserveNewlines === true;
  let output = '';
  let last = 0;
  let depth = 0;
  for (let i = 0; i < tokens.length; i += 3) {
    const kind = tokens[i],
      start = tokens[i + 1],
      end = tokens[i + 2];
    if (kind === Kind.Close) {
      if (--depth > 0) continue;
      if (preserve) output += breaks(input, last, end);
      last = end;
    } else {
      if (kind === Kind.Open && depth++ > 0) continue;
      output += input.slice(last, start);
      last = kind === Kind.Open ? start : end;
    }
  }
  if (!depth) return output + input.slice(last);
  return preserve ? output + breaks(input, last, input.length) : output;
}
