import strip, { type StripOptions } from '@repomix/strip-comments';

const options: StripOptions = { language: 'js-scanner' };
const result: string = strip('a/* comment */b', options);
export const output: string = strip.first(strip.line(strip.block(result)));
