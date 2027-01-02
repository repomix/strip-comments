import type { StripOptions } from '../../index.js';
import type { Edges } from './lines.js';
import { emit, layout } from './regex/emit.js';
import type { Profile } from './regex/profile.js';
import { tokenize } from './regex/tokens.js';
import { lastMarker } from './search.js';
import { select } from './select.js';

export function selectedComments(input: string, profile: Profile, options: StripOptions) {
  if (!(options.line && profile.line) && !(options.block && profile.open)) return [];
  const end = !profile.scan ? lastMarker(input, profile.markers) + 1 : input.length;
  if (!end) return [];
  return select(tokenize(input, profile, end), options);
}

export function stripRegex(input: string, profile: Profile, options: StripOptions, edges?: Edges) {
  const ranges = selectedComments(input, profile, options);
  return emit(input, ranges, profile, layout(options), edges);
}
