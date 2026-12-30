import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import strip from '../../index.js';

const options = { language: 'lua' };

describe('Lua', () => {
  it.each([
    ['local s = [[ -- keep ]]', 'local s = [[ -- keep ]]'],
    ['local s = [==[ --[[ keep ]] ]==] -- c', 'local s = [==[ --[[ keep ]] ]==] '],
    ["local a = '' print('--k')", "local a = '' print('--k')"],
    ['--[==[ gone ]] still ]==] y()', ' y()'],
    ['---@param x string\nprint("\\"--")', '\nprint("\\"--")'],
    ['print("a\\z\n --b")--c', 'print("a\\z\n --b")'],
    ['--[[\\]] x()', ' x()'],
    ['--[=[x]=]--[[y]]z', 'z'],
  ])('reads %s', (input, expected) => expect(strip(input, options)).toBe(expected));

  it('keeps disabled comment kinds opaque', () => {
    const block = '--[=[\n-- hi\n]=]';
    const line = '-- --[[ hi';
    const input = [line, block, 'x()'].join('\n');
    expect(strip.first(block + line, { ...options, preserveNewlines: true })).toBe('\n\n' + line);
    expect(strip.line(input, options)).toBe(`\n${block}\nx()`);
    expect(strip.block(input, options)).toBe(`${line}\n\nx()`);
    expect(strip(input, { ...options, preserveNewlines: true })).toBe('\n\n\n\nx()');
  });

  it('reads near misses in linear time and retains unsupported levels', () => {
    const text = '[================x'.repeat(100000);
    expect(strip(text + '-- hi', options)).toBe(text);
    const deep = '[=================[--keep';
    expect(strip(deep, options)).toBe(deep);
    expect(strip('--' + deep, options)).toBe('--' + deep);
  });

  it('preserves comment markers at each bracket level', async () => {
    await fc.assert(
      fc.property(fc.integer({ min: 0, max: 16 }), fc.string(), (level, body) => {
        const eq = '='.repeat(level);
        const value = `[${eq}[--${body.replace(/\]/g, '')} ]${eq}]`;
        expect(strip(value + '-- end', options)).toBe(value);
      }),
    );
  });
});
