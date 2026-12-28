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

declare const exports: Record<string, Language>;

exports.ada = { LINE_REGEX: /^--.*/ };
exports.apl = { LINE_REGEX: /^⍝.*/ };

exports.applescript = {
  BLOCK_OPEN_REGEX: /^\(\*/,
  BLOCK_CLOSE_REGEX: /^\*\)/,
  NESTED_BLOCK_COMMENTS: true,
};

exports.csharp = {
  LINE_REGEX: /^\/\/.*/,
};

exports.haskell = {
  BLOCK_OPEN_REGEX: /^\{-/,
  BLOCK_CLOSE_REGEX: /^-\}/,
  LINE_REGEX: /^--[^\r\n]*/,
  NESTED_BLOCK_COMMENTS: true,
};

exports.html = {
  BLOCK_OPEN_REGEX: /^\n*<!--(?!-?>)/,
  BLOCK_CLOSE_REGEX: /^(?<!(?:<!-))-->/,
  BLOCK_CLOSE_LOOSE_REGEX: /^(?<!(?:<!-))--\s*>/,
  BLOCK_CLOSE_STRICT_NEWLINE_REGEX: /^(?<!(?:<!-))-->(\s*\n+|\n*)/,
  BLOCK_CLOSE_STRICT_LOOSE_REGEX: /^(?<!(?:<!-))--\s*>(\s*\n+|\n*)/,
};

exports.javascript = {
  // Use negative lookahead to avoid matching /** when followed by / (i.e., /**/)
  // This ensures /**/ is parsed as /* followed by */ instead of /** with no closing
  BLOCK_OPEN_REGEX: /^\/\*(?:\*(?!\/))?(!?)/,
  BLOCK_CLOSE_REGEX: /^\*\/(\n?)/,
  LINE_REGEX: /^\/\/(!?).*/,
};

exports.lua = {
  BLOCK_OPEN_REGEX: /^--\[={0,16}\[/,
  BLOCK_CLOSE_REGEX: /^\]={0,16}\]/,
  LINE_REGEX: /^--[^\r\n]*/,
};

exports.matlab = {
  BLOCK_OPEN_REGEX: /^%{/,
  BLOCK_CLOSE_REGEX: /^%}/,
  LINE_REGEX: /^(?:%|(?<=\.\.\.))(!?)[^\r\n]*/,
  NESTED_BLOCK_COMMENTS: true,
};

exports.perl = {
  LINE_REGEX: /^#(!?)[^\r\n]*/,
  BLOCK_OPEN_REGEX: /^=[a-zA-Z]\w*/,
  BLOCK_CLOSE_REGEX: /^(?:=cut\b[^\r\n]*|$)/,
};

exports.php = {
  ...exports.javascript,
  // Attributes begin with #[. A closing tag also ends a line comment.
  LINE_REGEX: /^(#(?!\[)|\/\/)[^\r\n]*?(?=\?>|[\n\r]|$)/,
};

exports.python = {
  BLOCK_OPEN_REGEX: /^(?:"""|''')/,
  BLOCK_CLOSE_REGEX: /^(?:"""|''')/,
  BLOCK_REQUIRES_LINE_START: true,
  LINE_REGEX: /^#.*/,
};

exports.ruby = {
  BLOCK_OPEN_REGEX: /^(?<![^\n])=begin(?=[ \t]|\r?\n|$)/,
  BLOCK_CLOSE_REGEX: /^(?<![^\n])=end(?=[ \t]|\r?\n|$)/,
  LINE_REGEX: /^#.*/,
};

exports.shebang = exports.hashbang = {
  LINE_REGEX: /^#!.*/,
};

exports.go = {
  BLOCK_OPEN_REGEX: /^\/\*(?:\*(?!\/))?(!?)/,
  BLOCK_CLOSE_REGEX: /^\*\/(\n?)/,
  LINE_REGEX: /^\/\/(?!go:)(!?).*/,
};

exports.c = { ...exports.javascript };
exports.cpp = exports.c;
exports.cxx = exports.c;
exports.cc = exports.c;
exports.csharp = { ...exports.javascript };
exports.css = {
  BLOCK_OPEN_REGEX: exports.javascript.BLOCK_OPEN_REGEX,
  BLOCK_CLOSE_REGEX: exports.javascript.BLOCK_CLOSE_REGEX,
};
exports.java = { ...exports.javascript };
exports.js = exports.javascript;
// Preserve bare URLs such as --cdn:https://host. A comment containing
// /* after a property colon would otherwise swallow the next declaration.
// Bound the lookahead at the next colon so probes cannot overlap.
const styleLine = /^(?:(?<!:)|(?=\/\/(?!\S))|(?<!\bhttps?:|:[ \t]*[a-z][\w+.-]*:)(?=\/\/[^:;\r\n]*\/\*))\/\/(!?).*/i;
exports.less = { ...exports.javascript, LINE_REGEX: styleLine };
exports.pascal = exports.applescript;
exports.ocaml = exports.applescript;
exports.sass = { ...exports.javascript, LINE_REGEX: styleLine };
exports.sql = { ...exports.ada };
exports.swift = {
  ...exports.javascript,
  NESTED_BLOCK_COMMENTS: true,
};
exports.ts = exports.javascript;
exports.typscript = exports.javascript;
exports.xml = { ...exports.html };

exports.rust = { ...exports.javascript, NESTED_BLOCK_COMMENTS: true };
exports.kotlin = { ...exports.javascript, NESTED_BLOCK_COMMENTS: true };
exports.dart = { ...exports.javascript, NESTED_BLOCK_COMMENTS: true };

exports.shell = { LINE_REGEX: /^#[^\r\n]*/ };
exports.yaml = { LINE_REGEX: /^#[^\r\n]*/ };

exports.elixir = { LINE_REGEX: exports.python.LINE_REGEX };

exports.vue = {};
exports.svelte = exports.vue;

exports.toml = { LINE_REGEX: /^#(!?)[^\r\n]*/ };

exports.dockerfile = { LINE_REGEX: /^#(!?)[^\r\n]*/ };

exports.makefile = { LINE_REGEX: /^#(!?)[^\r\n]*/ };

exports.cmake = {
  BLOCK_OPEN_REGEX: /^#\[=*\[(!?)/,
  BLOCK_CLOSE_REGEX: /^\]=*\]/,
  LINE_REGEX: /^#(!?)[^\r\n]*/,
};

exports.hcl = {
  BLOCK_OPEN_REGEX: /^\/\*(!?)/,
  BLOCK_CLOSE_REGEX: /^\*\//,
  LINE_REGEX: /^(?:#|\/\/)(!?)[^\r\n]*/,
};

exports.nix = {
  BLOCK_OPEN_REGEX: /^\/\*(!?)/,
  BLOCK_CLOSE_REGEX: /^\*\//,
  LINE_REGEX: /^#(!?)[^\r\n]*/,
};

exports.graphql = { LINE_REGEX: /^#[^\r\n]*/ };

exports.zig = { LINE_REGEX: /^\/\/(!?)[^\r\n]*/ };

exports.scala = { ...exports.javascript, BLOCK_OPEN_REGEX: /^\/\*(!?)/, NESTED_BLOCK_COMMENTS: true };

exports.groovy = { ...exports.javascript };

exports.r = { LINE_REGEX: /^#(!?)[^\r\n]*/ };

exports.batch = { LINE_REGEX: /^@?(?:[Rr][Ee][Mm]|::)(!?)[^\r\n]*/ };

exports.powershell = {
  LINE_REGEX: /^#(!?)[^\r\n]*/,
  BLOCK_OPEN_REGEX: /^<#(?=(!?))/,
  BLOCK_CLOSE_REGEX: /^#>/,
};
export = exports;
