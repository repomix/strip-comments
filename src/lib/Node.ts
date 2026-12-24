type LeafType = 'text' | 'open' | 'close' | 'line' | 'newline';
type Child = (Node<LeafType> & { nodes?: never }) | Block;

interface NodeInput<T> {
  type: T;
  value?: string;
  match?: RegExpExecArray | null;
  newline?: string;
}

class Node<T extends string = LeafType> {
  declare type: T;
  declare value?: string;
  declare match?: RegExpExecArray;
  declare newline: string;

  constructor(node: NodeInput<T>) {
    this.type = node.type;
    if (node.value) this.value = node.value;
    if (node.match) this.match = node.match;
    this.newline = node.newline || '';
  }
  get protected(): boolean {
    return Boolean(this.match) && (this.match as RegExpExecArray)[1] === '!';
  }
}

class Block extends Node<'root' | 'block'> {
  declare nodes: Child[];
  declare openDelimiter?: string;

  constructor(node: NodeInput<'root' | 'block'> & { nodes?: Child[] }) {
    super(node);
    this.nodes = node.nodes || [];
  }
  push(node: Child) {
    this.nodes.push(node);
  }
  get protected(): boolean {
    return this.nodes.length > 0 && this.nodes[0].protected === true;
  }
}

export = { Node, Block };
