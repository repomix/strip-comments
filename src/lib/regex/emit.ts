import type { StripOptions } from '../../../index.js';
import { blockRun, type Edges, wholeInput } from '../lines.js';
import { isWord, Kind } from './comments.js';

interface Traits {
  separateWords?: boolean;
  multilineLine?: boolean;
}

// Continued Makefile and Sass comments historically accept truthy values
// when first or protection is requested. Blocks always require true.
export function layout({ first, preserveNewlines, safe, keepProtected }: StripOptions) {
  const preserveBlocks = preserveNewlines === true;
  const preserveLines = first || safe || keepProtected ? !!preserveNewlines : preserveBlocks;
  return { first, preserveBlocks, preserveLines };
}

// The line breaks of a removed comment, as they were.
function breaks(input: string, start: number, end: number) {
  // Bound each search so adjacent blocks never rescan the rest of the line.
  const comment = input.slice(start, end);
  if (comment.includes('\r')) return comment.match(/\r\n?|\n/g)?.join('') ?? '';
  let count = 0;
  for (let i = comment.indexOf('\n'); i !== -1; i = comment.indexOf('\n', i + 1)) count++;
  return '\n'.repeat(count);
}

/** Write the gaps between selected ranges, preserving word boundaries and requested line breaks. */
export function emit(
  input: string,
  ranges: number[],
  traits: Traits,
  { first, preserveBlocks, preserveLines }: ReturnType<typeof layout>,
  edges: Edges = wholeInput,
) {
  if (!ranges.length) return input;
  const isBlock = (index: number) => (ranges[index - 1] & ~Kind.Protected) === Kind.Block;
  let output = '';
  let last = 0;
  let wordBefore = false;
  let checked = -1; // last block in a run that shares a line with code
  for (let i = 1; i < ranges.length; i += 3) {
    const block = isBlock(i);
    const start = ranges[i];
    const end = ranges[i + 1];
    if (block && !preserveBlocks && i > checked) {
      const run = blockRun(input, ranges, i, 3, edges, first ? undefined : isBlock);
      if (run.to >= 0) {
        output += input.slice(last, run.from);
        last = run.to;
        wordBefore = false;
        if (first) break;
        i = run.index;
        continue;
      }
      checked = run.index;
    }
    // Carry the left boundary across adjacent removed blocks.
    if (traits.separateWords && start > last) wordBefore = isWord(input.charCodeAt(start - 1));
    output += input.slice(last, start);
    if (block) {
      const lines = preserveBlocks ? breaks(input, start, end) : '';
      if (lines) {
        output += lines;
        wordBefore = false;
      } else if (wordBefore && isWord(input.charCodeAt(end))) output += ' ';
    } else if (traits.multilineLine && preserveLines) output += breaks(input, start, end);
    last = end;
    if (first) break;
  }
  return output + input.slice(last);
}
