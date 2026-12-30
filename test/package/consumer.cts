import strip = require('@repomix/strip-comments');

const options: strip.StripOptions = { language: 'js-scanner' };
const result: string = strip('a/* comment */b', options);
export const tree: strip.Block = strip.parse(result);
