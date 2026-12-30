const assert = require('node:assert/strict');
const strip = require('@repomix/strip-comments');

assert.equal(typeof strip, 'function');
assert.equal(strip.name, '');
assert.deepEqual(Object.keys(strip), ['block', 'line', 'first', 'parse']);
assert.equal(strip('run();// comment'), 'run();');
assert.equal(strip('a/* comment */b', { language: 'js-scanner' }), 'a b');
const manifest = require('@repomix/strip-comments/package.json');
assert.equal(manifest.type, 'module');
assert.deepEqual(Object.keys(manifest.exports), ['.', './package.json']);
assert.throws(() => require('@repomix/strip-comments/index.js'));
assert.throws(() => require('@repomix/strip-comments/lib/languages'));
