import strip = require('@repomix/strip-comments');

const result: string = strip('a/* comment */b', { language: 'js-scanner' });
if (result !== 'a b') throw new Error('Unexpected CommonJS bundle result');
