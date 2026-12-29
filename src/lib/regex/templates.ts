// Bound each failed search by the next opener. A tag cannot borrow a
// later tag's closer, even in a long run of unfinished templates.
export const jinjaComment =
  /(?<=^[ \t]*|#\}[ \t]*)\{#(?=[ \t-])(?:(?!\{#|#\})[^\r\n])*?#\}(?=[ \t]*(?:$|#|\/\/|\{#))/my;

export const jinjaBlock = /[ \t]*\{#(?:(?!\{#)[\s\S])*?#\}/y;
