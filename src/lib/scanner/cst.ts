import type { StripOptions } from '../../../index.js';
import { Block, Node } from '../Node.js';
import { BLOCK_OPEN_REGEX, Char, LINE_PROTECTED_REGEX } from './chars.js';
import { compileScanner } from './emit.js';
import { scannerRanges } from './scan.js';

type ScannerTree = InstanceType<typeof Block> & { compileScanner: (options?: StripOptions) => string };

/**
 * Parses `input` into the same CST shape as `lib/parse.js`, using
 * `scanComments` to find the comments, so `lib/compile.js` handles every
 * option (`line`, `block`, `keepProtected`, `first`, `preserveNewlines`) the
 * same way it does for the regex languages.
 */

export const parseScanner = (input: string, options: StripOptions = {}) => {
  const scan = scannerRanges(input, options);
  const { ranges } = scan;
  const cst = new Block({ type: 'root', nodes: [] }) as ScannerTree;
  let last = 0;

  const text = (value: string) => {
    if (value) cst.push(new Node({ type: 'text', value }));
  };

  for (let k = 0; k < ranges.length; k += 2) {
    const start = ranges[k];
    const end = ranges[k + 1];
    const isBlock = input.charCodeAt(start + 1) === Char.Asterisk;

    if (isBlock ? !options.block : !options.line) continue;

    text(input.slice(last, start));
    const value = input.slice(start, end);

    if (isBlock) {
      // Same tokens as the javascript regexes: `/*`, `/**` or `/*!` opens and
      // `*/` closes. Unlike the regex path, the line break after `*/` is kept.
      const open = BLOCK_OPEN_REGEX.exec(value) as RegExpExecArray;
      const closed = end - start >= open[0].length + 2 && value.endsWith('*/');
      const block = new Block({ type: 'block' });
      block.push(new Node({ type: 'open', value: open[0], match: open }));
      const inner = value.slice(open[0].length, closed ? -2 : value.length);
      if (inner) block.push(new Node({ type: 'text', value: inner }));
      last = end;
      if (closed) block.push(new Node({ type: 'close', value: '*/' }));
      cst.push(block);
    } else {
      cst.push(new Node({ type: 'line', value, match: LINE_PROTECTED_REGEX.exec(value) }));
      last = end;
    }
  }

  text(input.slice(last));
  // lib/compile.js hands the CST back here, see compileScanner
  cst.compileScanner = (compileOptions) => compileScanner(input, scan, compileOptions);
  return cst;
};
