import { Char } from '../scanner/chars.js';

// Flat [kind, start, end, ...] ranges in source order, without overlaps.
// Selection leaves the protection bit in place. The writer only needs the base kind.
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

export const isWord = (c: number) =>
  (c >= Char.LowerA && c <= Char.LowerZ) ||
  (c >= Char.UpperA && c <= Char.UpperZ) ||
  (c >= Char.Digit0 && c <= Char.Digit9) ||
  c === Char.Underscore;
