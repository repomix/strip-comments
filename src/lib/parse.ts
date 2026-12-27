import type { StripOptions } from '../..';
import { profile } from './regex/profile';
import { buildTree } from './regex/tree';
import { parseSfc } from './sfc';

import scanner = require('./scanner');

const parse = (input: string, options: StripOptions = {}) => {
  if (typeof input !== 'string') throw new TypeError('Expected input to be a string');
  const language = profile(options);
  if (language?.sfc) return parseSfc(input, options);
  return language ? buildTree(input, language, options) : scanner.parseScanner(input, options);
};

export = parse;
