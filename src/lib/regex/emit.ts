import type { StripOptions } from '../../../index.js';
import { isWord, Kind } from '../comments.js';
import { blockRun, type Edges, wholeInput } from '../lines.js';

interface Traits {
  separateWords?: boolean;
  separateTokens?: boolean;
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
  const limit = first ? 3 : ranges.length;
  let output = '';
  let last = 0;
  let separateBefore = false;
  let checked = -1; // last block in a run that shares a line with code
  for (let i = 0; i < limit; i += 3) {
    const block = !(ranges[i] & Kind.Line);
    const start = ranges[i + 1];
    const end = ranges[i + 2];
    if (block && !preserveBlocks && i > checked) {
      const run = blockRun(input, ranges, i, limit, edges);
      if (run.to >= 0) {
        output += input.slice(last, run.from);
        last = run.to;
        separateBefore = false;
        i = run.index;
        continue;
      }
      checked = run.index;
    }
    // Carry the left boundary across adjacent removed blocks.
    if (start > last) {
      if (traits.separateTokens) separateBefore = !/[\s(),;]/.test(input[start - 1]);
      else if (traits.separateWords) separateBefore = isWord(input.charCodeAt(start - 1));
    }
    output += input.slice(last, start);
    if (block) {
      const lines = preserveBlocks ? breaks(input, start, end) : '';
      if (lines) {
        output += lines;
        separateBefore = false;
      } else if (
        separateBefore &&
        !(traits.separateTokens && i + 3 < limit && ranges[i + 4] === end && !(ranges[i + 3] & Kind.Line)) &&
        (traits.separateTokens ? end < input.length && !/[\s(),;]/.test(input[end]) : isWord(input.charCodeAt(end)))
      ) {
        // A gap also keeps operators apart, including -/**/- and //**/*.
        output += ' ';
        separateBefore = false;
      }
    } else if (traits.multilineLine && preserveLines) output += breaks(input, start, end);
    last = end;
  }
  return output + input.slice(last);
}
