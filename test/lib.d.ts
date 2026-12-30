// Type the built modules without shipping internal declarations.
declare module '*/lib/scanner.js' {
  export const scanComments: typeof import('../src/lib/scanner').scanComments;
}

declare module '*/lib/scanner/skim.js' {
  export const skim: typeof import('../src/lib/scanner/skim').skim;
}

// The rules of the last release, to find the comments without the code under test.
declare module 'strip-comments-release/lib/regex/profile.js' {
  export interface Profile {
    open?: RegExp;
    close?: RegExp;
    line?: RegExp;
    separateWords: boolean;
    multilineLine?: boolean;
    rawText?: object;
  }
  export const profile: (options: { language?: string }) => Profile | null;
}

declare module 'strip-comments-release/lib/regex/tokens.js' {
  import type { Profile } from 'strip-comments-release/lib/regex/profile.js';
  export const tokenize: (input: string, profile: Profile, options: object, tree: boolean) => number[];
}

declare module 'strip-comments-release/lib/scanner/scan.js' {
  export const scannerRanges: (input: string, options: object) => { ranges: number[] };
}
