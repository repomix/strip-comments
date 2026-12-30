import type { StripOptions } from '../../index.js';
import type { Block } from './Node.js';
import { isWord } from './regex/tokens.js';
import { respectBlockOptions, separateWords } from './regex/tree.js';

type Tree = InstanceType<typeof Block> & { compileScanner?: (options: StripOptions) => string };

export const compile = (cst: Tree, options: StripOptions = {}) => {
  // `language: 'js-scanner'` compiles from its own comment ranges (lib/scanner.js)
  if (typeof cst.compileScanner === 'function') return cst.compileScanner(options);
  const keepProtected = options.safe === true || options.keepProtected === true;
  const preserve = options.preserveNewlines === true;
  let firstSeen = false;
  const respectOptions = options.first || respectBlockOptions.has(cst);
  const separate = separateWords.has(cst);
  let previous = '';
  let gap = false;

  // Visit each leaf once, even with deeply nested blocks. While preserving
  // newlines, only count breaks inside the outermost removed block.
  const stack = [{ node: cst, index: 0, breaksOnly: false }];
  let output = '';
  while (stack.length) {
    const frame = stack[stack.length - 1];
    if (frame.index === frame.node.nodes.length) {
      stack.pop();
      continue;
    }
    const child = frame.node.nodes[frame.index++];
    // Nested blocks inherit the outer block's decision, even inside a protected block.
    const keepRest = options.first && (firstSeen || (preserve && frame.node !== cst));
    if (child.type === 'block') {
      const protectedBlock = keepProtected && child.protected;
      const breaksOnly = frame.breaksOnly || (!keepRest && preserve && !(respectOptions && protectedBlock));
      if (breaksOnly) firstSeen = true;
      if (separate && !keepRest && (breaksOnly || !protectedBlock)) gap = true;
      if (breaksOnly || keepRest || protectedBlock) {
        stack.push({ node: child, index: 0, breaksOnly });
      } else firstSeen = true;
    } else if (child.type === 'line' && !keepRest) {
      if (keepProtected && child.protected) output += child.value;
      else {
        firstSeen = true;
        if (options.preserveNewlines && child.value?.includes('\n')) output += child.value.replace(/[^\n]/g, '');
      }
    } else if (frame.breaksOnly) {
      const text = child.value || '';
      for (let i = 0; i < text.length; i++) {
        if (text[i] === '\n') {
          output += '\n';
          previous = '';
        }
      }
    } else {
      const value = child.value || '';
      if (gap && isWord(previous.charCodeAt(previous.length - 1)) && isWord(value.charCodeAt(0))) output += ' ';
      output += value;
      previous = value;
      gap = false;
    }
  }
  return output;
};
