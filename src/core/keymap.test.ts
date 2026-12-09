import { describe, expect, it } from 'vitest';
import { checkKeymap, defineKeymap, KeymapError, steps } from './keymap';

const run = () => {};
const modes = { normal: {}, edit: { enter: 'E' } };

describe('defineKeymap', () => {
  it('defaults home to normal and keeps the bindings', () => {
    const km = defineKeymap({
      modes,
      bindings: [{ keys: 'J', modes: ['normal'], help: 'next', run }],
    });
    expect(km.home).toBe('normal');
    expect(km.bindings).toHaveLength(1);
  });
  it('refuses a binding that names an unknown mode', () => {
    expect(() =>
      defineKeymap({ modes, bindings: [{ keys: 'J', modes: ['nope'], help: 'x', run }] }),
    ).toThrow(KeymapError);
  });
  it('refuses a home mode that does not exist', () => {
    expect(() => defineKeymap({ home: 'nope', modes, bindings: [] })).toThrow(KeymapError);
  });
});

describe('steps', () => {
  it('splits a sequence and lowercases single letters', () => {
    expect(steps(['G', 'G'])).toEqual(['g', 'g']);
    expect(steps('Shift+G')).toEqual(['shift+g']);
  });
});

describe('checkKeymap', () => {
  const km = (bindings: any[]) => defineKeymap({ modes, bindings });
  it('is clean for one key per mode', () => {
    expect(
      checkKeymap(
        km([
          { keys: 'J', modes: ['normal'], help: 'a', run },
          { keys: 'J', modes: ['edit'], help: 'b', run },
        ]),
      ),
    ).toEqual([]);
  });
  it('reports the same key twice in one mode', () => {
    const c = checkKeymap(
      km([
        { keys: 'J', modes: ['normal'], help: 'a', run },
        { keys: 'j', modes: ['normal'], help: 'b', run },
      ]),
    );
    expect(c).toEqual([{ mode: 'normal', keys: 'j', other: 'j', kind: 'same' }]);
  });
  it('reports a sequence that starts with another binding', () => {
    const c = checkKeymap(
      km([
        { keys: 'G', modes: ['normal'], help: 'a', run },
        { keys: ['G', 'G'], modes: ['normal'], help: 'b', run },
      ]),
    );
    expect(c).toEqual([{ mode: 'normal', keys: 'g', other: 'g g', kind: 'prefix' }]);
  });
  it('treats a mode enter key as a binding of the home mode', () => {
    const c = checkKeymap(km([{ keys: 'E', modes: ['normal'], help: 'a', run }]));
    expect(c).toEqual([{ mode: 'normal', keys: 'e', other: 'e', kind: 'same' }]);
  });
});
