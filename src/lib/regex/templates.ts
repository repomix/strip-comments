// Bound each failed search by the next opener. A tag cannot borrow a
// later tag's closer, even in a long run of unfinished templates.
export const jinjaComment =
  /(?<=^[ \t]*|#\}[ \t]*)\{#(?=[ \t-])(?:(?!\{#|#\})[^\r\n])*?#\}(?=[ \t]*(?:$|#|\/\/|\{#))/my;

// Python dictionaries and PowerShell script blocks can start on their own
// line. Require the next line to be a Jinja directive in these languages.
const beforeControl = /[ \t]*(?:#[^\r\n]*)?\r?\n[ \t]*\{%[^\r\n]*?%\}/y;

export function skipJinjaBeforeControl(input: string, pos: number) {
  jinjaComment.lastIndex = pos;
  if (!jinjaComment.test(input)) return -1;
  beforeControl.lastIndex = jinjaComment.lastIndex;
  return beforeControl.test(input) ? jinjaComment.lastIndex : -1;
}

export const jinjaBlock = /[ \t]*\{#(?:(?!\{#)[\s\S])*?#\}/y;
