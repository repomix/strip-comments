import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type strip from '../../index.js';

export function entryPoint() {
  if (process.argv.length !== 3) throw new Error('Expected a module path');
  return pathToFileURL(resolve(process.argv[2]));
}

export const profiles = {
  c: ['cpp', 'cxx', 'cc'],
  java: [],
  csharp: [],
  css: [],
  sass: [],
  less: [],
  ada: [],
  sql: [],
  apl: [],
  applescript: [],
  pascal: [],
  ocaml: [],
  haskell: [],
  html: [],
  xml: [],
  lua: [],
  matlab: [],
  perl: [],
  php: [],
  python: [],
  ruby: [],
  shebang: ['hashbang'],
  go: [],
  swift: [],
  rust: [],
  kotlin: [],
  dart: [],
  shell: [],
  yaml: [],
  elixir: [],
  vue: [],
  svelte: [],
  toml: [],
  dockerfile: [],
  makefile: [],
  cmake: [],
  hcl: [],
  nix: [],
  graphql: [],
  zig: [],
  scala: [],
  groovy: [],
  r: [],
  batch: [],
  powershell: [],
  scss: [],
};

// Keep the rotation of languages across corpus excerpts stable.
export const languages = [
  'ada',
  'apl',
  'applescript',
  'csharp',
  'haskell',
  'html',
  'lua',
  'matlab',
  'perl',
  'php',
  'python',
  'ruby',
  'hashbang',
  'shebang',
  'go',
  'c',
  'cpp',
  'cxx',
  'cc',
  'css',
  'java',
  'less',
  'pascal',
  'ocaml',
  'sass',
  'sql',
  'swift',
  'xml',
  'rust',
  'kotlin',
  'dart',
  'shell',
  'yaml',
  'elixir',
  'vue',
  'svelte',
  'toml',
  'dockerfile',
  'makefile',
  'cmake',
  'hcl',
  'nix',
  'graphql',
  'zig',
  'scala',
  'groovy',
  'r',
  'batch',
  'powershell',
  'scss',
];
// These names read their input with the scanner and have no regex profile.
export const scannerLanguages = ['javascript', 'js', 'jsx', 'ts', 'typescript', 'tsx'];

export const methods = ['strip', 'block', 'line', 'first'] as const;
export type Method = (typeof methods)[number];

export function explicitSyntax(options: strip.StripOptions) {
  const language = options.language?.toLowerCase() ?? 'javascript';
  if (!scannerLanguages.includes(language)) return;
  return {
    ...options,
    language: 'javascript',
    jsx: options.jsx ?? (language !== 'ts' && language !== 'typescript'),
    typescript: options.typescript ?? true,
  };
}

export function result(
  strip: typeof import('../../index.js').default,
  method: Method,
  input: string,
  options: strip.StripOptions,
) {
  const fn = method === 'strip' ? strip : strip[method];
  // The unsupported spelling in the fixture matrix exercises the error contract.
  if (options.language !== 'typscript') return fn(input, options);
  try {
    return JSON.stringify(fn(input, options));
  } catch (error) {
    return JSON.stringify({ error: (error as Error).constructor.name, message: (error as Error).message });
  }
}

export async function referenceScanner(): Promise<typeof import('../../src/lib/scanner').scanComments | undefined> {
  const base = process.env.SCANNER_REFERENCE;
  if (!base) return;
  const { scanComments } = await import(new URL('./lib/scanner.js', pathToFileURL(resolve(base))).href);
  if (typeof scanComments !== 'function') throw new Error('Missing reference scanner');
  return scanComments;
}
