const { readFileSync } = require('node:fs');
const { createRequire } = require('node:module');
const load = createRequire(require('node:path').resolve('package.json'));
const parser = load(`postcss-${process.argv[2]}`);
const tokens = [];
try {
  parser.parse(readFileSync(0, 'utf8')).walk((node) => {
    if (node.type !== 'comment') {
      tokens.push(
        JSON.stringify([node.type, node.prop, node.value, node.selector, node.name, node.params, node.important]),
      );
    }
  });
  console.log(JSON.stringify([tokens, true]));
} catch (error) {
  if (error.name !== 'CssSyntaxError') throw error;
  console.log(JSON.stringify([[], false]));
}
