import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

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
  applescript: ['pascal', 'ocaml'],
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
  vue: ['svelte'],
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

export const frozenLanguages = [
  'ada',
  'apl',
  'applescript',
  'csharp',
  'haskell',
  'html',
  'javascript',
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
  'js',
  'less',
  'pascal',
  'ocaml',
  'sass',
  'sql',
  'swift',
  'ts',
  'typscript',
  'xml',
];

export const addedLanguages = [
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
const removed = ['typscript', ...scannerLanguages];
export const languages = [...frozenLanguages, ...addedLanguages].filter((name) => !removed.includes(name));

// 2.x has no names for these. Compare with the closest one.
export const releaseNames: Record<string, string> = { jsx: 'js', tsx: 'ts', typescript: 'ts', scss: 'sass' };

export const methods = ['strip', 'block', 'line', 'first'] as const;
export type Method = (typeof methods)[number];

export function result(
  strip: typeof import('../../index.js').default,
  method: Method,
  input: string,
  options: import('../../index.js').StripOptions,
) {
  const fn = method === 'strip' ? strip : strip[method];
  try {
    return JSON.stringify(fn(input, { ...options }));
  } catch (error) {
    return JSON.stringify({ error: (error as Error).constructor.name, message: (error as Error).message });
  }
}

// A backslash in a legacy block no longer hides a delimiter.
const blockOpeners: Record<string, string> = {
  html: '<!--',
  xml: '<!--',
  applescript: '(*',
  pascal: '(*',
  ocaml: '(*',
  haskell: '{-',
  matlab: '%{',
};

// Only compare against 2.6.0 where the syntax under test has not changed.
export function unchanged(name: string, input: string) {
  const language = name.toLowerCase();
  if (scannerLanguages.includes(language)) return false;
  if (language === 'html' && /<(?:script|style|textarea|title|xmp)(?=[\s/>])/i.test(input)) return false;
  if (language === 'xml' && input.includes('<![CDATA[')) return false;
  if (language === 'haskell' || addedLanguages.includes(language)) return false;
  if (['perl', 'python', 'ruby'].includes(language) && /^\uFEFF?#!/.test(input)) return false;
  // These profiles now preserve a word boundary across removed blocks.
  if (
    ['c', 'cc', 'cpp', 'cxx', 'java', 'go', 'php', 'swift', 'csharp', 'css', 'sass', 'less'].includes(language) &&
    /\w\/\*/.test(input) &&
    /\*\/\n?\w/.test(input)
  )
    return false;
  const opener = blockOpeners[language];
  if (opener && input.indexOf(opener) >= 0 && input.lastIndexOf('\\') > input.indexOf(opener)) return false;
  if (language === 'perl') return !/['"`\\#=]/.test(input);
  if (language === 'matlab') return !/['"`\\%]|\.\.\.|^\uFEFF?#!/.test(input);
  if (language === 'lua') return !/['"`\\]|\[=*\[|--.*[\u2028\u2029]/.test(input);
  if (language === 'php') return !/['"`\\#]|\/\/|<\?|<<</.test(input);
  if (['c', 'cc', 'cpp', 'cxx', 'java', 'go'].includes(language)) return !/['"`\\]|\/\/go:/.test(input);
  if (language === 'sql' && /^[ \t]*\/\*[^*'"`$\r\n]*\*\/[ \t]*\r?$/m.test(input)) return false;
  if (['python', 'sql'].includes(language)) return !/['"`\\]/.test(input);
  if (language === 'swift' && input.includes('#/')) return false;
  if (['swift', 'csharp'].includes(language)) return !/['"`\\]/.test(input);
  if (language === 'ruby' && /[^\n]=(?:begin|end)/.test(input)) return false;
  if (['ruby'].includes(language)) return !/['"`\\%$/<]/.test(input);
  if (['css', 'sass', 'less'].includes(language)) return !/['"`\\]|url\(|\/\//i.test(input);
  return true;
}
