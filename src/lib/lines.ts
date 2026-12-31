// Whether the edges of a piece of input are also the edges of a line. A style
// section starts after its tag, so its first line already holds code.
export interface Edges {
  start: boolean;
  end: boolean;
}

export const wholeInput: Edges = { start: true, end: true };

const isBlank = (c: string) => c === ' ' || c === '\t';
const isBreak = (c: string) => c === '\n' || c === '\r';

// The index after the spaces and tabs from `pos`.
export function skipBlanks(input: string, pos: number) {
  while (isBlank(input[pos])) pos++;
  return pos;
}

// The start of the line of `pos` if only spaces and tabs come before it, or -1.
// A line after a backslash belongs to the line above, as in a macro of C.
function blankBefore(input: string, pos: number, edges: Edges) {
  while (pos && isBlank(input[pos - 1])) pos--;
  // A byte order mark is not code.
  if (!pos || (pos === 1 && input[0] === '\uFEFF')) return edges.start ? pos : -1;
  if (!isBreak(input[pos - 1])) return -1;
  let above = pos - (input.startsWith('\r\n', pos - 2) ? 2 : 1);
  while (isBlank(input[above - 1])) above--;
  return input[above - 1] === '\\' ? -1 : pos;
}

// The start of the next line if only spaces and tabs come after `pos`, or -1.
export function blankAfter(input: string, pos: number, edges: Edges) {
  return nextLine(input, skipBlanks(input, pos), edges);
}

function nextLine(input: string, pos: number, edges: Edges) {
  if (pos === input.length) return edges.end ? pos : -1;
  if (!isBreak(input[pos])) return -1;
  return pos + (input.startsWith('\r\n', pos) ? 2 : 1);
}

// The index points at start in [start, end] or [kind, start, end].
// Only blocks separated by spaces or tabs can join. With first, none can.
// A nonnegative to removes the entire line range [from, to). Otherwise
// the scanner uses from and the next nonblank position for statement breaks.
export function blockRun(
  input: string,
  ranges: number[],
  index: number,
  width: 2 | 3,
  edges: Edges,
  canJoin?: (index: number) => boolean,
) {
  const start = ranges[index];
  let after = skipBlanks(input, ranges[index + 1]);
  while (canJoin && index + width < ranges.length && ranges[index + width] <= after && canJoin(index + width)) {
    index += width;
    after = skipBlanks(input, ranges[index + 1]);
  }
  const from = blankBefore(input, start, edges);
  const to = from < 0 ? -1 : nextLine(input, after, edges);
  return { index, after, from, to };
}
