import type { StripOptions } from '../../index.js';
import { profile } from './regex/profile.js';
import { buildTree } from './regex/tree.js';
import { parseScanner } from './scanner.js';
import { parseSfc } from './sfc.js';

/**
 * Parse a string and return the root of its concrete syntax tree (CST).
 *
 * ```js
 * const tree = strip.parse('/* a *\/run();// b', { line: true, block: true });
 * console.log(tree.nodes.map(node => node.type));
 * // => ['block', 'text', 'line']
 * ```
 * @name  .parse
 * @param  {String} `input` string to parse
 * @param  {Object} `options` enable `line`, `block` or both to recognize comments (both off by default)
 * @return {Block} root node of the CST
 * @api public
 */

export const parse = (input: string, options: StripOptions = {}) => {
  if (typeof input !== 'string') throw new TypeError('Expected input to be a string');
  const language = profile(options);
  if (language?.sfc) return parseSfc(input, options);
  return language ? buildTree(input, language, options) : parseScanner(input, options);
};
