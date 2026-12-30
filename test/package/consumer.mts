import strip, { type Block, type Node, type StripOptions } from '@repomix/strip-comments';

const options: StripOptions = { language: 'js-scanner' };
const result: string = strip('a/* comment */b', options);
const tree: Block = strip.parse(strip.first(strip.line(strip.block(result))));
export const child: Node = tree.nodes[0];
