// Type the built modules without shipping internal declarations.
declare module '*/lib/scanner.js' {
  export const scanComments: typeof import('../src/lib/scanner').scanComments;
}

declare module '*/lib/scanner/skim.js' {
  export const skim: typeof import('../src/lib/scanner/skim').skim;
}

declare module '*/lib/comments.js' {
  export const Kind: typeof import('../src/lib/comments').Kind;
}
