import strip = require('@repomix/strip-comments');

const options: strip.StripOptions = { language: 'js-scanner' };
const result: string = strip('a/* comment */b', options);
export const output: string = strip.first(strip.line(strip.block(result)));
