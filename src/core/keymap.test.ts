import { describe, expect, it } from 'vitest';
import { defineKeymap, KeymapError, steps } from './keymap';

const run = () => {};
const modes = { normal: {}, edit: { enter: 'e' } };

describe('defineKeymap', () => {
  it('defaults home to normal and keeps the bindings', () => {
    const km = defineKeymap({
      modes,
      bindings: [{ keys: 'j', modes: ['normal'], help: 'next', run }],
    });
    expect(km.home).toBe('normal');
    expect(km.bindings).toHaveLength(1);
  });
  it('refuses a binding that names an unknown mode', () => {
    expect(() =>
      defineKeymap({ modes, bindings: [{ keys: 'j', modes: ['nope'], help: 'x', run }] }),
    ).toThrow(KeymapError);
  });
  it('accepts late together with every other field', () => {
    const km = defineKeymap({
      modes,
      bindings: [
        {
          keys: 'Enter',
          alt: ['ctrl+s'],
          modes: ['normal'],
          views: [],
          when: 'always',
          late: true,
          inFields: true,
          count: true,
          confirm: { prompt: 'sure?' },
          help: 'save',
          run,
        },
      ],
    });
    expect(km.bindings[0]?.late).toBe(true);
  });
  it('refuses a home mode that does not exist', () => {
    expect(() => defineKeymap({ home: 'nope', modes, bindings: [] })).toThrow(KeymapError);
  });
});

describe('steps', () => {
  it('splits a sequence and lowercases single letters', () => {
    expect(steps(['g', 'g'])).toEqual(['g', 'g']);
    expect(steps('Shift+G')).toEqual(['shift+g']);
  });
});

describe('defineKeymap views and fields', () => {
  const base = { modes: { normal: {} }, views: ['gallery', 'image'] };
  const b = (over: object) => ({ keys: 'j', modes: ['normal'], help: 'x', run, ...over });
  it('accepts a binding on a listed view', () => {
    expect(defineKeymap({ ...base, bindings: [b({ views: ['gallery'] })] }).views).toEqual([
      'gallery',
      'image',
    ]);
  });
  it('refuses a binding that names an unknown view', () => {
    expect(() => defineKeymap({ ...base, bindings: [b({ views: ['nope'] })] })).toThrow(
      KeymapError,
    );
  });
  it('refuses a view on a binding when the keymap has no views', () => {
    expect(() =>
      defineKeymap({ modes: { normal: {} }, bindings: [b({ views: ['gallery'] })] }),
    ).toThrow(KeymapError);
  });
  it('refuses an unknown when', () => {
    expect(() => defineKeymap({ ...base, bindings: [b({ when: 'sometimes' })] })).toThrow(
      KeymapError,
    );
  });
  it('refuses both run and command', () => {
    expect(() => defineKeymap({ ...base, bindings: [b({ command: 'next' })] })).toThrow(
      KeymapError,
    );
  });
  it('accepts a help-only binding with neither', () => {
    expect(() => defineKeymap({ ...base, bindings: [b({ run: undefined })] })).not.toThrow();
  });
  it('refuses an empty alt key', () => {
    expect(() => defineKeymap({ ...base, bindings: [b({ alt: [''] })] })).toThrow(KeymapError);
  });
});

describe('defineKeymap after', () => {
  const withKeys = (keys: string) =>
    defineKeymap({
      modes: { normal: {} },
      bindings: [{ keys, modes: ['normal'], help: 'x', run, after: true }],
    });
  it('refuses after on a single chord', () => {
    expect(() => withKeys('g')).toThrow(KeymapError);
  });
  it('accepts after on a sequence', () => {
    expect(() => withKeys('g g')).not.toThrow();
  });
});
