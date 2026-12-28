import type { StripOptions } from '../../..';

import nodes = require('../Node');

import type { Profile } from './profile';
import { Kind, QUOTED, tokenize } from './tokens';

const { Node, Block } = nodes;
// Remember the parsing profile without adding properties to the public CST.
export const separateWords = new WeakSet<InstanceType<typeof Block>>();
export const respectBlockOptions = new WeakSet<InstanceType<typeof Block>>();
const escaped = /\\./y;
const newline = /\r*\n/y;

export function buildTree(input: string, profile: Profile, options: StripOptions) {
  const tokens = tokenize(input, profile, options, true);
  const root = new Block({ type: 'root' });
  if (profile.separateWords) separateWords.add(root);
  if (profile.opaqueComments === 'standard') respectBlockOptions.add(root);
  const stack = [root];
  let block = root;
  let last = 0;
  let textMatch: RegExpExecArray | undefined;

  // Replay only matches exposed on the tree, including captures and index.
  function match(regex: RegExp | undefined, start: number) {
    if (!regex) throw new Error('Missing token pattern');
    regex.lastIndex = start;
    return regex.exec(input) as RegExpExecArray;
  }
  function flush(end: number) {
    if (last < end) block.push(new Node({ type: 'text', value: input.slice(last, end), match: textMatch }));
    textMatch = undefined;
  }

  for (let i = 0; i < tokens.length; i += 3) {
    const kind = tokens[i],
      start = tokens[i + 1],
      end = tokens[i + 2];
    if (kind === Kind.Text) {
      // Merged text inherits a match only from its first piece.
      if (start === last && !profile.strings) textMatch = match(input[start] === '\\' ? escaped : QUOTED, start);
      continue;
    }
    flush(start);
    last = end;
    const value = input.slice(start, end);
    if (kind === Kind.Newline) block.push(new Node({ type: 'newline', value, match: match(newline, start) }));
    else if (kind === Kind.Line) {
      // A shell comment may end before a closing backtick on the same line.
      const line = profile.scanLine ? profile.scanLine.exec(value) : match(profile.line, start);
      if (profile.scanLine && line) {
        line.index = start;
        line.input = input;
      }
      block.push(new Node({ type: 'line', value, match: line }));
    } else if (kind === Kind.Open) {
      const child = new Block({ type: 'block' });
      if (profile.triple) child.openDelimiter = value;
      block.push(child);
      stack.push(child);
      block = child;
      block.push(new Node({ type: 'open', value, match: match(profile.open, start) }));
    } else {
      const close = match(profile.close, start);
      block.push(new Node({ type: 'close', value, match: close, newline: close[1] || '' }));
      stack.pop();
      block = stack[stack.length - 1];
    }
  }
  flush(input.length);
  return root;
}
