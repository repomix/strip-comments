import assert from 'node:assert/strict';
import test from 'node:test';
import strip from '../../index.js';

const input = 'a/* block */b// line';

test('exports a callable with four enumerable methods in order', () => {
  assert.equal(typeof strip, 'function');
  assert.equal(strip.name, '');
  assert.deepEqual(Object.keys(strip), ['block', 'line', 'first', 'parse']);
  for (const method of Object.values(strip)) assert.equal(typeof method, 'function');
});

test('inherited language names leave the input intact', () => {
  for (const language of ['constructor', '__proto__']) assert.equal(strip(input, { language }), input);
});

test('language lookup ignores case and retains the typscript alias', () => {
  assert.equal(strip(input, { language: 'JS-Scanner' }), 'a b');
  assert.equal(strip(input, { language: 'typscript' }), 'ab');
});

test('parse requires an explicit line or block flag to recognize comments', () => {
  for (const language of ['javascript', 'js-scanner']) {
    const tree = strip.parse(input, { language });
    assert.deepEqual(tree.nodes.map(node => [node.type, node.value]), [['text', input]]);
  }
});

test('invalid arguments preserve error classes and messages', () => {
  for (const fn of [strip, ...Object.values(strip)]) {
    assert.throws(() => fn(42), { constructor: TypeError, message: 'Expected input to be a string' });
    assert.throws(() => fn(input, { language: 'typescript' }), {
      constructor: Error, message: 'Language "typescript" is not supported by strip-comments'
    });
    assert.throws(() => fn(input, { language: 42 }), {
      constructor: TypeError, message: '(options.language || "javascript").toLowerCase is not a function'
    });
  }
  assert.throws(() => strip.parse(input, null), {
    constructor: TypeError, message: "Cannot read properties of null (reading 'language')"
  });
});
