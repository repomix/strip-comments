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
  javascript: ['js', 'ts', 'typscript'],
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
];
export const languages = [...frozenLanguages, ...addedLanguages];

export const methods = ['strip', 'block', 'line', 'first', 'parse'] as const;
export type Method = (typeof methods)[number];

// JSON alone loses absent vs undefined fields, getters and RegExp match metadata.
function treeValue(_key: string, value: unknown) {
  if (value === undefined) return { undefined: true };
  if (typeof value === 'function') return { function: value.name };
  if (Array.isArray(value) && 'index' in value) {
    return { captures: [...value], index: value.index, groups: (value as RegExpExecArray).groups };
  }
  if (value && typeof value === 'object' && 'type' in value) {
    return {
      constructor: value.constructor.name,
      keys: Object.keys(value),
      protected: (value as { protected?: boolean }).protected,
      ...value,
    };
  }
  return value;
}

export function result(
  strip: typeof import('../../index.js'),
  method: Method,
  input: string,
  options: import('../../index.js').StripOptions,
) {
  const fn = method === 'strip' ? strip : strip[method];
  let output: ReturnType<typeof fn>;
  try {
    output = fn(input, { ...options });
  } catch (error) {
    return JSON.stringify({ error: (error as Error).constructor.name, message: (error as Error).message });
  }
  return JSON.stringify(output, method === 'parse' ? treeValue : undefined);
}

// A backslash in a legacy block no longer creates an escape match in the
// tree or hides a delimiter. Still compare the direct and CST paths.
const blockOpeners: Record<string, string> = {
  html: '<!--',
  xml: '<!--',
  javascript: '/*',
  js: '/*',
  ts: '/*',
  typscript: '/*',
  applescript: '(*',
  pascal: '(*',
  ocaml: '(*',
  haskell: '{-',
  matlab: '%{',
};

// Only compare against 2.6.0 where the syntax under test has not changed.
export function unchanged(language: string, input: string) {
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
  if (language === 'sql' && (input.includes('[') || input.includes('/*'))) return false;
  if (['python', 'sql'].includes(language)) return !/['"`\\]/.test(input);
  if (
    language === 'swift' &&
    (input.includes('#/') || /(?:^|[\n=(,:[]|\b(?:return|try|in))[ \t]*\/(?![\s/*])/.test(input))
  )
    return false;
  if (['swift', 'csharp'].includes(language)) return !/['"`\\]/.test(input);
  if (language === 'ruby' && /[^\n]=(?:begin|end)|=(?:begin|end)(?![ \t]|\r?\n|$)/.test(input)) return false;
  if (['ruby'].includes(language)) return !/['"`\\%$/<]/.test(input);
  if (language === 'sass') {
    const last = input.lastIndexOf('/*');
    if (last >= 0 && last + 1 >= input.lastIndexOf('*/')) return false;
  }
  if (['css', 'sass', 'less'].includes(language)) return !/['"`\\]|url\(|\/\//i.test(input);
  return true;
}
