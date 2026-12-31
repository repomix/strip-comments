import type { StripOptions } from '../../index.js';
import type { Edges } from './lines.js';
import { emit, layout } from './regex/emit.js';
import type { Profile } from './regex/profile.js';
import { selectedComments } from './regex/select.js';

export function stripRegex(input: string, profile: Profile, options: StripOptions, edges?: Edges) {
  const ranges = selectedComments(input, profile, options);
  return emit(input, ranges, profile, layout(options), edges);
}
