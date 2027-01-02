const endless = /[ \t]*=(?![=~>])/y;
const assignment = /[ \t]*(?:=(?![=>~])|\|\|=|&&=)/y;
const block = /[ \t]*\|(?!\|)/y;
const conditional = new Set(['if', 'unless', 'while', 'until']);

// A block inherits locals but its new bindings expire at the closing brace
// or end. Methods and classes get a fresh set. Keep lookup constant time.
export class Locals {
  private names = new Set<string>();
  private added: string[] = [];
  private scopes: ({ names: Set<string>; mark: number } | undefined)[] = [];
  private params = -1;
  private loop = false;
  private endless = 0;

  endStatement() {
    this.loop = false;
    if (this.endless && this.scopes.length === this.endless) {
      this.leave();
      this.endless = 0;
    }
  }

  signature(input: string, i: number) {
    endless.lastIndex = i;
    if (endless.test(input)) this.endless = this.scopes.length;
  }

  bind(name: string) {
    if (this.names.has(name)) return;
    this.names.add(name);
    this.added.push(name);
  }

  enterBlock(input: string, i: number) {
    this.scopes.push({ names: this.names, mark: this.added.length });
    block.lastIndex = i;
    this.params = block.test(input) ? block.lastIndex : -1;
  }

  leave() {
    const scope = this.scopes.pop();
    if (!scope) return;
    while (this.added.length > scope.mark) this.names.delete(this.added.pop() as string);
    this.names = scope.names;
  }

  word(input: string, name: string, i: number, start: boolean, parameter: boolean) {
    if (name === 'end') this.leave();
    else if (name === 'do') {
      if (!this.loop) this.enterBlock(input, i);
      this.loop = false;
    } else if (name === 'def' || name === 'class' || name === 'module') {
      this.scopes.push({ names: this.names, mark: this.added.length });
      this.names = new Set();
    } else if (name === 'case' || name === 'begin' || name === 'for' || (start && conditional.has(name))) {
      this.scopes.push(undefined);
      if (name === 'while' || name === 'until' || name === 'for') this.loop = true;
    } else {
      assignment.lastIndex = i;
      if (parameter || this.params >= 0 || assignment.test(input)) this.bind(name);
      return this.names.has(name);
    }
    return false;
  }

  endParams(i: number) {
    if (this.params !== i) this.params = -1;
  }
}
