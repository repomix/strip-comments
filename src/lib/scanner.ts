/**
 * A small scanner that finds the comments in JavaScript, TypeScript and JSX
 * source. Unlike the shared regex parser, it knows enough of the grammar to
 * skip over strings, template literals (including nested `${}`), regular
 * expression literals and JSX text, so `//` or `/*` inside those is not
 * mistaken for a comment.
 *
 * It is not a full parser. Where the grammar is ambiguous without one (for
 * example `/` as division or as the start of a regex), it uses the previous
 * token to decide, and prefers keeping a comment over cutting code.
 */

import type { StripOptions } from '../../index.js';
import type { Edges } from './lines.js';
import { emitScanner } from './scanner/emit.js';
import { scannerRanges } from './scanner/scan.js';

export { scanComments } from './scanner/scan.js';

export const stripScanner = (input: string, options: StripOptions, edges?: Edges) =>
  emitScanner(input, scannerRanges(input, options), options, edges);
