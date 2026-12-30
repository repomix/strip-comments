/**
 * Options for stripping comments
 */
export interface StripOptions {
  /**
   * The programming language of the input string. Use `'ts'` or `'typescript'`
   * for `.ts`, `.mts` and `.cts` sources. The default reads JavaScript, JSX and
   * TSX, like `'js'`, `'jsx'` and `'tsx'`. `'js-scanner'` keeps every line break
   * next to a removed block comment.
   * @default 'javascript'
   */
  language?: string;
  /**
   * For JavaScript and TypeScript, recognize JSX. Without it, `<T>value` is a
   * type assertion.
   * @default false for `'ts'` and `'typescript'`, true otherwise
   */
  jsx?: boolean;
  /**
   * For JavaScript and TypeScript, apply TypeScript-only readings, such as
   * `f<T>/x` being type arguments and a division. Independent of `jsx`.
   * @default true, or !jsx with `'js-scanner'`
   */
  typescript?: boolean;
  /**
   * Enable line comments in `strip.block()` and `strip.parse()` (off by default).
   * Ignored by `strip()`, `strip.line()` and `strip.first()`.
   */
  line?: boolean;
  /**
   * Enable block comments in `strip.line()` and `strip.parse()` (off by default).
   * Ignored by `strip()`, `strip.block()` and `strip.first()`.
   */
  block?: boolean;
  /**
   * Keep protected comments (e.g. `/*!` and `//!`)
   * @default false
   */
  keepProtected?: boolean;
  /**
   * Alias for `keepProtected`
   */
  safe?: boolean;
  /**
   * Preserve newlines after comments are stripped
   * @default false
   */
  preserveNewlines?: boolean;
  /**
   * Strip only the first comment
   * @default false
   */
  first?: boolean;
}

/**
 * A node in the Concrete Syntax Tree (CST)
 */
export interface Node {
  type: string;
  value?: string;
  match?: RegExpExecArray;
  newline: string;
  protected: boolean;
}

/**
 * A block node in the CST, containing child nodes
 */
export interface Block extends Node {
  nodes: (Node | Block)[];
  push(node: Node | Block): void;
}

/**
 * Strip both kinds of comment regardless of `line` and `block`.
 * @example strip('run();// c', { line: false }); // => 'run();'
 * @param input - String from which to strip comments
 * @param options - Options for stripping
 * @returns Modified string with comments removed
 */
declare function strip(input: string, options?: StripOptions): string;

declare namespace strip {
  export type { Block, Node, StripOptions };

  /**
   * Strip block comments regardless of `block`. Include line comments only with `line: true`.
   * @param input - String from which to strip comments
   * @param options - Options for stripping
   * @returns Modified string with block comments removed
   */
  export function block(input: string, options?: StripOptions): string;

  /**
   * Strip line comments regardless of `line`. Include block comments only with `block: true`.
   * @param input - String from which to strip comments
   * @param options - Options for stripping
   * @returns Modified string with line comments removed
   */
  export function line(input: string, options?: StripOptions): string;

  /**
   * Strip the first comment of either kind regardless of `line` and `block`.
   * @param input - String from which to strip the first comment
   * @param options - Options for stripping
   * @returns Modified string with the first comment removed
   */
  export function first(input: string, options?: StripOptions): string;

  /**
   * Parse a string and return a CST (Concrete Syntax Tree)
   * @param input - String to parse
   * @param options - Options for parsing
   * @returns CST representing the parsed input
   */
  export function parse(input: string, options?: StripOptions): Block;
}

export default strip;
// The value that require() returns.
export { strip as 'module.exports' };
