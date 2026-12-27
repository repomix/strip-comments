// Type the built CommonJS modules without shipping internal declarations.
declare module '*/lib/scanner.js' {
  export const scanComments: typeof import('../src/lib/scanner').scanComments;
  export type ScannerTree = ReturnType<typeof import('../src/lib/scanner').parseScanner>;
}

declare module '*/lib/compile.js' {
  const compile: typeof import('../src/lib/compile');
  export default compile;
}

declare module '*/lib/scanner/skim.js' {
  export const skim: typeof import('../src/lib/scanner/skim').skim;
}
