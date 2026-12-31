import type { StripOptions } from '../../../index.js';
import { lastMarker } from '../search.js';
import { Kind } from './comments.js';
import type { Profile } from './profile.js';
import { tokenize } from './tokens.js';

/** Compact the reader's ranges in place. Only the emitter knows when to stop for `first`. */
export function select(found: number[], options: StripOptions) {
  const keep = options.safe === true || options.keepProtected === true;
  if (options.line && options.block && !keep) {
    for (let i = 0; i < found.length; i += 3) found[i] &= ~Kind.Protected;
    return found;
  }
  let next = 0;
  for (let i = 0; i < found.length; i += 3) {
    const kind = found[i];
    if (keep && kind & Kind.Protected) continue;
    const type = kind & ~Kind.Protected;
    if (!(type === Kind.Line ? options.line : options.block)) continue;
    found[next++] = type;
    found[next++] = found[i + 1];
    found[next++] = found[i + 2];
  }
  found.length = next;
  return found;
}

export function selectedComments(input: string, profile: Profile, options: StripOptions) {
  if (!(options.line && profile.line) && !(options.block && profile.open)) return [];
  const end = !profile.scan && profile.markers ? lastMarker(input, profile.markers) + 1 : input.length;
  return select(tokenize(input, profile, end), options);
}
