export const section = /\{\{~?#[a-zA-Z](?:(?!\{\{)[^\r\n])*?\}\}/y;

// Bound each failed search by the next opener. A tag cannot borrow a
// later tag's closer, even in a long run of unfinished templates.
export const jinjaComment =
  /(?<=^[ \t]*|#\}[ \t]*)\{#(?=[ \t-])(?:(?!\{#|#\})[^\r\n])*?#\}(?=[ \t]*(?:$|#|\/\/|\{#))/my;

export const jinjaBlock = /[ \t]*\{#(?:(?!\{#)[\s\S])*?#\}/y;

// An unmatched apostrophe is literal. Escaped apostrophes cannot restart
// a failed search, so each run is scanned at most twice.
const actionString = /(?<![\\\w])'(?:[^'\\\r\n]|\\[^\r\n])*'/y;

// A literal closer in a template string is part of its value, e.g. {{ "}}" }}.
export function actionEnd(input: string, i: number, close: string) {
  if (close === '#}') return input.indexOf(close, i);
  let quote = '';
  for (; i < input.length; i++) {
    const c = input[i];
    if (quote) {
      if (c === quote) quote = '';
      else if (c === '\\' && quote !== '`') i++;
    } else if (c === '"' || c === '`' || (c === "'" && close === '%}')) quote = c;
    else if (c === "'") {
      actionString.lastIndex = i;
      if (actionString.test(input)) i = actionString.lastIndex - 1;
    } else if (c === close[0] && input[i + 1] === '}') return i;
  }
  return -1;
}
