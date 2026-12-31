import type { StripOptions } from '../../index.js';
import { Kind } from './comments.js';

/** Keep selected ranges in order. An uncertain range still occupies its place for first. */
export function select(found: number[], options: StripOptions) {
  const keep = options.safe === true || options.keepProtected === true;
  if (options.line && options.block && !keep) return found;
  let next = 0;
  for (let i = 0; i < found.length; i += 3) {
    const kind = found[i];
    if (keep && kind & Kind.Protected) continue;
    if (!(kind & Kind.Line ? options.line : options.block)) continue;
    found[next++] = kind;
    found[next++] = found[i + 1];
    found[next++] = found[i + 2];
  }
  found.length = next;
  return found;
}
