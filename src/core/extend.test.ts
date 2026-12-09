import { describe, expect, it } from 'vitest';
import { extendKeymap } from './extend';
import { defineKeymap, KeymapError } from './keymap';

const run = () => {};
const km = defineKeymap({
  views: ['a'],
  modes: { normal: {}, edit: { enter: 'e' } },
  bindings: [
    { keys: 'j', modes: ['normal'], help: 'next', run },
    { keys: 'x', modes: ['normal'], views: ['a'], help: 'x', run },
  ],
});
const extra = (over: object) =>
  ({ keys: 'k', modes: ['normal'], help: 'k', run, ...over }) as never;

describe('extendKeymap', () => {
  it('appends a new binding', () => {
    const r = extendKeymap(km, [extra({})]);
    expect(r.keymap.bindings).toHaveLength(3);
    expect(r.dropped).toEqual([]);
  });
  it('drops an extra binding on a key the keymap already uses in the same cell', () => {
    const r = extendKeymap(km, [extra({ keys: 'j' })]);
    expect(r.keymap.bindings).toHaveLength(2);
    expect(r.dropped).toHaveLength(1);
  });
  it('drops an extra that repeats a mode enter key', () => {
    expect(extendKeymap(km, [extra({ keys: 'e' })]).dropped).toHaveLength(1);
  });
  it('keeps an extra on the same key in another view', () => {
    const two = defineKeymap({
      views: ['a', 'b'],
      modes: { normal: {} },
      bindings: [{ keys: 'x', modes: ['normal'], views: ['a'], help: 'x', run }],
    });
    const r = extendKeymap(two, [extra({ keys: 'x', views: ['b'] })]);
    expect(r.dropped).toEqual([]);
    expect(r.keymap.bindings).toHaveLength(2);
  });
  it('throws for an extra that names an unknown mode', () => {
    expect(() => extendKeymap(km, [extra({ modes: ['nope'] })])).toThrow(KeymapError);
  });
});
