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
    expect(extendKeymap(km, [extra({})]).keymap.bindings).toHaveLength(3);
  });
  it('keeps an extra on a key the keymap already uses, and drops nothing', () => {
    const r = extendKeymap(km, [extra({ keys: 'j' }), extra({ keys: 'e' })]);
    expect(r.keymap.bindings).toHaveLength(4);
    expect(r).not.toHaveProperty('dropped');
  });
  it('throws for an extra that names an unknown mode', () => {
    expect(() => extendKeymap(km, [extra({ modes: ['nope'] })])).toThrow(KeymapError);
  });
});
