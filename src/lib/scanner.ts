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

import type { StripOptions } from '../..';

import cst = require('./scanner/cst');
import emit = require('./scanner/emit');
import scan = require('./scanner/scan');

// Node finds the names for `import { scanComments }` only in shorthand exports.
const { parseScanner } = cst;
const { compileScanner } = emit;
const { scanComments, scannerRanges } = scan;

// strip() only needs ranges. Leave CST construction to strip.parse().
const stripScanner = (input: string, options: StripOptions) =>
  compileScanner(input, scannerRanges(input, options), options);

export = { scanComments, parseScanner, stripScanner };
