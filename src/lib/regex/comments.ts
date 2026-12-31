// Flat [kind, start, end, ...] ranges in source order, without overlaps.
// Readers mark both kinds. Selection clears the flag before emission.
// biome-ignore lint/suspicious/noConstEnum: Inline token kinds with tsc.
export const enum Kind {
  Block = 0,
  Line = 1,
  Protected = 2,
}

export type Scan = (input: string, offset: number, found: number[]) => void;

export function mark(kind: Kind, marker: string | undefined) {
  return marker === '!' ? kind | Kind.Protected : kind;
}
