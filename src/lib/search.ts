// V8 rules out absent markers faster with a forward search.
export function lastMarker(input: string, markers: readonly string[]) {
  let last = -1;
  for (const marker of markers) if (input.includes(marker, last + 1)) last = input.lastIndexOf(marker);
  return last;
}
