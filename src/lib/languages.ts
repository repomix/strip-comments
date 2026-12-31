interface Language {
  LINE_REGEX?: RegExp;
  PROTECTED_LINE_COMMENTS?: boolean;
  BLOCK_OPEN_REGEX?: RegExp;
  BLOCK_CLOSE_REGEX?: RegExp;
  BLOCK_REQUIRES_LINE_START?: boolean;
  NESTED_BLOCK_COMMENTS?: boolean;
}

// Without a prototype, names such as `constructor` are not languages.
export const languages: Record<string, Language> = Object.create(null);

const slashBlocks: Language = {
  // Use negative lookahead to avoid matching /** when followed by / (i.e., /**/)
  // This ensures /**/ is parsed as /* followed by */ instead of /** with no closing
  BLOCK_OPEN_REGEX: /^\/\*(?:\*(?!\/))?(!?)/,
  BLOCK_CLOSE_REGEX: /^\*\//,
};

const slashComments: Language = {
  ...slashBlocks,
  LINE_REGEX: /^\/\/.*/,
  PROTECTED_LINE_COMMENTS: true,
};

const hashComments: Language = {
  LINE_REGEX: /^#[^\r\n]*/,
  PROTECTED_LINE_COMMENTS: true,
};

languages.ada = { LINE_REGEX: /^--.*/ };
languages.apl = { LINE_REGEX: /^⍝.*/ };

languages.applescript = {
  BLOCK_OPEN_REGEX: /^\(\*/,
  BLOCK_CLOSE_REGEX: /^\*\)/,
  NESTED_BLOCK_COMMENTS: true,
};

languages.csharp = { ...slashComments };

languages.haskell = {
  BLOCK_OPEN_REGEX: /^\{-/,
  BLOCK_CLOSE_REGEX: /^-\}/,
  LINE_REGEX: /^--[^\r\n]*/,
  NESTED_BLOCK_COMMENTS: true,
};

languages.html = {
  BLOCK_OPEN_REGEX: /^<!--(?!-?>)/,
  BLOCK_CLOSE_REGEX: /^(?<!(?:<!-))-->/,
};

languages.lua = {
  BLOCK_OPEN_REGEX: /^--\[={0,16}\[/,
  BLOCK_CLOSE_REGEX: /^\]={0,16}\]/,
  LINE_REGEX: /^--[^\r\n]*/,
};

languages.matlab = {
  BLOCK_OPEN_REGEX: /^%{/,
  LINE_REGEX: /^(?:%|(?<=\.\.\.))(!?)[^\r\n]*/,
};

languages.perl = {
  LINE_REGEX: /^#(!?)[^\r\n]*/,
  BLOCK_OPEN_REGEX: /^=[a-zA-Z]\w*/,
};

languages.php = {
  ...slashBlocks,
  // Attributes begin with #[. A closing tag also ends a line comment.
  LINE_REGEX: /^(?:#(?!\[)|\/\/)[^\r\n]*?(?=\?>|[\n\r]|$)/,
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
  ...slashComments,
  LINE_REGEX: /^\/\/(?!go:).*/,
};

languages.c = { ...slashComments };
languages.cpp = languages.c;
languages.cxx = languages.c;
languages.cc = languages.c;
languages.css = slashBlocks;
languages.java = { ...slashComments };
languages.less = { ...slashComments };
languages.pascal = languages.applescript;
languages.ocaml = languages.applescript;
languages.sass = { ...slashComments };
languages.sql = { ...languages.ada, ...slashBlocks };
languages.swift = {
  ...slashComments,
  NESTED_BLOCK_COMMENTS: true,
};
languages.xml = { ...languages.html };

languages.rust = { ...slashComments, NESTED_BLOCK_COMMENTS: true };
languages.kotlin = { ...slashComments, NESTED_BLOCK_COMMENTS: true };
languages.dart = { ...slashComments, NESTED_BLOCK_COMMENTS: true };

languages.shell = { LINE_REGEX: /^#[^\r\n]*/ };
languages.yaml = { LINE_REGEX: /^#[^\r\n]*/ };

languages.elixir = { LINE_REGEX: languages.python.LINE_REGEX };

languages.vue = {};
languages.svelte = languages.vue;

languages.toml = { ...hashComments };

languages.dockerfile = { LINE_REGEX: /^#(!?)[^\r\n]*/ };

languages.makefile = { LINE_REGEX: /^#(!?)[^\r\n]*/ };

languages.cmake = {
  BLOCK_OPEN_REGEX: /^#\[=*\[(!?)/,
  BLOCK_CLOSE_REGEX: /^\]=*\]/,
  ...hashComments,
};

languages.hcl = {
  BLOCK_OPEN_REGEX: /^\/\*(!?)/,
  BLOCK_CLOSE_REGEX: /^\*\//,
  LINE_REGEX: /^(?:#|\/\/)[^\r\n]*/,
  PROTECTED_LINE_COMMENTS: true,
};

languages.nix = {
  BLOCK_OPEN_REGEX: /^\/\*(!?)/,
  BLOCK_CLOSE_REGEX: /^\*\//,
  ...hashComments,
};

languages.graphql = { LINE_REGEX: /^#[^\r\n]*/ };

languages.zig = { LINE_REGEX: /^\/\/[^\r\n]*/, PROTECTED_LINE_COMMENTS: true };

languages.scala = { ...slashComments, BLOCK_OPEN_REGEX: /^\/\*(!?)/, NESTED_BLOCK_COMMENTS: true };

languages.groovy = { ...slashComments };

languages.r = { ...hashComments };

languages.batch = { LINE_REGEX: /^@?(?:[Rr][Ee][Mm]|::)(!?)[^\r\n]*/ };

languages.powershell = {
  LINE_REGEX: /^#(!?)[^\r\n]*/,
  BLOCK_OPEN_REGEX: /^<#(?=(!?))/,
};

languages.scss = { ...slashComments };
