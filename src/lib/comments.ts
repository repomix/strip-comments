import { Char } from './scanner/chars.js';

// Flat [kind, start, end, ...] triples in source order. The low bit is the
// comment type. Selection leaves all marks on the surviving ranges.
export const Kind = {
  Block: 0,
  Line: 1,
  Protected: 2,
  Uncertain: 4,
  JsxTag: 8,
} as const;

export type Kind = typeof Kind.Block | typeof Kind.Line;

export type Scan = (input: string, offset: number, found: number[]) => void;

// Leave the interpreter directive as text and let the tokenizer handle its newline.
export function hashbangEnd(input: string) {
  return /^\uFEFF?#![^\r\n]*/.exec(input)?.[0].length ?? 0;
}

export function mark(kind: Kind, marker: string | undefined) {
  return marker === '!' ? kind | Kind.Protected : kind;
}

// JavaScript and the style languages protect //!, /*! and /**!.
export function slashKind(input: string, pos: number, block: boolean) {
  if (!block) return mark(Kind.Line, input[pos + 2]);
  return mark(Kind.Block, input[pos + 2] === '*' ? input[pos + 3] : input[pos + 2]);
}

// Only these blocks can join a run or disappear during look-ahead.
export function removableBlock(kind: number) {
  return !(kind & (Kind.Line | Kind.Uncertain));
}

export const isWord = (c: number) =>
  (c >= Char.LowerA && c <= Char.LowerZ) ||
  (c >= Char.UpperA && c <= Char.UpperZ) ||
  (c >= Char.Digit0 && c <= Char.Digit9) ||
  c === Char.Underscore;
