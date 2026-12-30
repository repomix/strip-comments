interface Language {
  LINE_REGEX?: RegExp;
  BLOCK_OPEN_REGEX?: RegExp;
  BLOCK_CLOSE_REGEX?: RegExp;
  BLOCK_CLOSE_LOOSE_REGEX?: RegExp;
  BLOCK_CLOSE_STRICT_NEWLINE_REGEX?: RegExp;
  BLOCK_CLOSE_STRICT_LOOSE_REGEX?: RegExp;
  BLOCK_REQUIRES_LINE_START?: boolean;
  NESTED_BLOCK_COMMENTS?: boolean;
}

// A plain object: names such as `constructor` resolve to inherited values.
export const languages: Record<string, Language> = {};

languages.ada = { LINE_REGEX: /^--.*/ };
languages.apl = { LINE_REGEX: /^⍝.*/ };

languages.applescript = {
  BLOCK_OPEN_REGEX: /^\(\*/,
  BLOCK_CLOSE_REGEX: /^\*\)/,
  NESTED_BLOCK_COMMENTS: true,
};

languages.csharp = {
  LINE_REGEX: /^\/\/.*/,
};

languages.haskell = {
  BLOCK_OPEN_REGEX: /^\{-/,
  BLOCK_CLOSE_REGEX: /^-\}/,
  LINE_REGEX: /^--[^\r\n]*/,
  NESTED_BLOCK_COMMENTS: true,
};

languages.html = {
  BLOCK_OPEN_REGEX: /^\n*<!--(?!-?>)/,
  BLOCK_CLOSE_REGEX: /^(?<!(?:<!-))-->/,
  BLOCK_CLOSE_LOOSE_REGEX: /^(?<!(?:<!-))--\s*>/,
  BLOCK_CLOSE_STRICT_NEWLINE_REGEX: /^(?<!(?:<!-))-->(\s*\n+|\n*)/,
  BLOCK_CLOSE_STRICT_LOOSE_REGEX: /^(?<!(?:<!-))--\s*>(\s*\n+|\n*)/,
};

languages.javascript = {
  // Use negative lookahead to avoid matching /** when followed by / (i.e., /**/)
  // This ensures /**/ is parsed as /* followed by */ instead of /** with no closing
  BLOCK_OPEN_REGEX: /^\/\*(?:\*(?!\/))?(!?)/,
  BLOCK_CLOSE_REGEX: /^\*\/(\n?)/,
  LINE_REGEX: /^\/\/(!?).*/,
};

languages.lua = {
  BLOCK_OPEN_REGEX: /^--\[={0,16}\[/,
  BLOCK_CLOSE_REGEX: /^\]={0,16}\]/,
  LINE_REGEX: /^--[^\r\n]*/,
};

languages.matlab = {
  BLOCK_OPEN_REGEX: /^%{/,
  BLOCK_CLOSE_REGEX: /^%}/,
  LINE_REGEX: /^(?:%|(?<=\.\.\.))(!?)[^\r\n]*/,
  NESTED_BLOCK_COMMENTS: true,
};

languages.perl = {
  LINE_REGEX: /^#(!?)[^\r\n]*/,
  BLOCK_OPEN_REGEX: /^=[a-zA-Z]\w*/,
  BLOCK_CLOSE_REGEX: /^(?:=cut\b[^\r\n]*|$)/,
};

languages.php = {
  ...languages.javascript,
  // Attributes begin with #[. A closing tag also ends a line comment.
  LINE_REGEX: /^(#(?!\[)|\/\/)[^\r\n]*?(?=\?>|[\n\r]|$)/,
};

languages.python = {
  BLOCK_OPEN_REGEX: /^(?:"""|''')/,
  BLOCK_CLOSE_REGEX: /^(?:"""|''')/,
  BLOCK_REQUIRES_LINE_START: true,
  LINE_REGEX: /^#.*/,
};

languages.ruby = {
  // Check the literal before looking back: most equals signs are assignments.
  BLOCK_OPEN_REGEX: /^=begin(?<![^\n]=begin)/,
  BLOCK_CLOSE_REGEX: /^=end(?<![^\n]=end)/,
  LINE_REGEX: /^#.*/,
};

languages.shebang = languages.hashbang = {
  LINE_REGEX: /^#!.*/,
};

languages.go = {
  BLOCK_OPEN_REGEX: /^\/\*(?:\*(?!\/))?(!?)/,
  BLOCK_CLOSE_REGEX: /^\*\/(\n?)/,
  LINE_REGEX: /^\/\/(?!go:)(!?).*/,
};

languages.c = { ...languages.javascript };
languages.cpp = languages.c;
languages.cxx = languages.c;
languages.cc = languages.c;
languages.csharp = { ...languages.javascript };
languages.css = {
  BLOCK_OPEN_REGEX: languages.javascript.BLOCK_OPEN_REGEX,
  BLOCK_CLOSE_REGEX: languages.javascript.BLOCK_CLOSE_REGEX,
};
languages.java = { ...languages.javascript };
languages.js = languages.javascript;
languages.less = { ...languages.javascript };
languages.pascal = languages.applescript;
languages.ocaml = languages.applescript;
languages.sass = { ...languages.javascript };
languages.sql = { ...languages.ada };
languages.swift = {
  ...languages.javascript,
  NESTED_BLOCK_COMMENTS: true,
};
languages.ts = languages.javascript;
languages.typscript = languages.javascript;
languages.xml = { ...languages.html };

languages.rust = { ...languages.javascript, NESTED_BLOCK_COMMENTS: true };
languages.kotlin = { ...languages.javascript, NESTED_BLOCK_COMMENTS: true };
languages.dart = { ...languages.javascript, NESTED_BLOCK_COMMENTS: true };

languages.shell = { LINE_REGEX: /^#[^\r\n]*/ };
languages.yaml = { LINE_REGEX: /^#[^\r\n]*/ };

languages.elixir = { LINE_REGEX: languages.python.LINE_REGEX };

languages.vue = {};
languages.svelte = languages.vue;

languages.toml = { LINE_REGEX: /^#(!?)[^\r\n]*/ };

languages.dockerfile = { LINE_REGEX: /^#(!?)[^\r\n]*/ };

languages.makefile = { LINE_REGEX: /^#(!?)[^\r\n]*/ };

languages.cmake = {
  BLOCK_OPEN_REGEX: /^#\[=*\[(!?)/,
  BLOCK_CLOSE_REGEX: /^\]=*\]/,
  LINE_REGEX: /^#(!?)[^\r\n]*/,
};

languages.hcl = {
  BLOCK_OPEN_REGEX: /^\/\*(!?)/,
  BLOCK_CLOSE_REGEX: /^\*\//,
  LINE_REGEX: /^(?:#|\/\/)(!?)[^\r\n]*/,
};

languages.nix = {
  BLOCK_OPEN_REGEX: /^\/\*(!?)/,
  BLOCK_CLOSE_REGEX: /^\*\//,
  LINE_REGEX: /^#(!?)[^\r\n]*/,
};

languages.graphql = { LINE_REGEX: /^#[^\r\n]*/ };

languages.zig = { LINE_REGEX: /^\/\/(!?)[^\r\n]*/ };

languages.scala = { ...languages.javascript, BLOCK_OPEN_REGEX: /^\/\*(!?)/, NESTED_BLOCK_COMMENTS: true };

languages.groovy = { ...languages.javascript };

languages.r = { LINE_REGEX: /^#(!?)[^\r\n]*/ };

languages.batch = { LINE_REGEX: /^@?(?:[Rr][Ee][Mm]|::)(!?)[^\r\n]*/ };

languages.powershell = {
  LINE_REGEX: /^#(!?)[^\r\n]*/,
  BLOCK_OPEN_REGEX: /^<#(?=(!?))/,
  BLOCK_CLOSE_REGEX: /^#>/,
};
