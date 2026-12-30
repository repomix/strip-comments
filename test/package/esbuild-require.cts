import bundled = require('@repomix/strip-comments');

const result: string = bundled.default('run();// comment');
if (typeof bundled !== 'object' || result !== 'run();') throw new Error('Unexpected bundled require result');
