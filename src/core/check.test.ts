import { describe, expect, it } from 'vitest';
import { checkKeymap } from './check';
import { defineKeymap } from './keymap';

const run = () => {};

describe('checkKeymap by cell', () => {
  const m = (bindings: any[], extra: object = {}) =>
    defineKeymap({
      views: ['a', 'b'],
      modes: { normal: {}, edit: { enter: 'e' } },
      bindings,
      ...extra,
    });
  const bind = (over: object) => ({ keys: 'j', modes: ['normal'], help: 'x', run, ...over });

  it('is clean for one key per cell', () => {
    expect(checkKeymap(m([bind({ views: ['a'] }), bind({ views: ['b'] })]))).toEqual([]);
  });
  it('is clean for the same key in two modes', () => {
    expect(checkKeymap(m([bind({}), bind({ modes: ['edit'] })]))).toEqual([]);
  });
  it('reports a repeated key in one view', () => {
    const c = checkKeymap(m([bind({ views: ['a'] }), bind({ views: ['a'], keys: 'j' })]));
    expect(c.filter((x) => x.kind === 'same' && x.view === 'a' && x.vim)).toHaveLength(1);
  });
  it('reports an alt that repeats the binding own key', () => {
    const c = checkKeymap(m([bind({ alt: ['j'] })]));
    expect(c.some((x) => x.kind === 'same')).toBe(true);
  });
  it('reports an alt that repeats another binding key', () => {
    const c = checkKeymap(
      m([bind({ keys: 'h', alt: ['ArrowLeft'] }), bind({ keys: 'ArrowLeft' })]),
    );
    expect(c.some((x) => x.kind === 'same' && x.keys === 'arrowleft')).toBe(true);
  });
  it('treats an always key as live in both vim states', () => {
    const c = checkKeymap(
      m([
        bind({ keys: 'Enter', when: 'always' }),
        bind({ keys: 'Enter', when: 'plain' }),
        bind({ keys: 'Enter' }),
      ]),
    );
    expect(c.some((x) => x.vim === false && x.kind === 'same')).toBe(true);
    expect(c.some((x) => x.vim === true && x.kind === 'same')).toBe(true);
  });
  it('lets a vim key and a plain key share a key', () => {
    expect(checkKeymap(m([bind({ keys: '1', when: 'plain' }), bind({ keys: '1' })]))).toEqual([]);
  });
  it('reports a sequence that starts another binding', () => {
    const c = checkKeymap(m([bind({ keys: 'g' }), bind({ keys: 'g g' })]));
    expect(c.some((x) => x.kind === 'prefix' && x.keys === 'g' && x.other === 'g g')).toBe(true);
  });
  it('treats a mode enter key as a vim binding of the home mode in every view', () => {
    const c = checkKeymap(m([bind({ keys: 'e', views: ['a'] })]));
    expect(c.some((x) => x.kind === 'same' && x.view === 'a')).toBe(true);
  });
  it('accepts a counted binding next to a digit binding: the digit wins until a count has begun', () => {
    expect(checkKeymap(m([bind({ count: true }), bind({ keys: '3' })]))).toEqual([]);
  });
  it('reports a command the host does not handle, only when commands is given', () => {
    const km = m([bind({ run: undefined, command: 'left' })]);
    expect(checkKeymap(km)).toEqual([]);
    expect(
      checkKeymap(km, { commands: ['right'] }).some(
        (x) => x.kind === 'command' && x.keys === 'left',
      ),
    ).toBe(true);
    expect(checkKeymap(km, { commands: ['left'] })).toEqual([]);
  });
  it('uses a null view when the keymap has no views', () => {
    const km = defineKeymap({ modes: { normal: {} }, bindings: [bind({}), bind({})] });
    expect(checkKeymap(km).every((x) => x.view === null)).toBe(true);
  });
});

describe('checkKeymap after', () => {
  const m = (bindings: any[]) => defineKeymap({ modes: { normal: {} }, bindings });
  const bind = (over: object) => ({ keys: 'g', modes: ['normal'], help: 'x', run, ...over });
  it('does not report a prefix when the longer binding is after', () => {
    const km = m([bind({ keys: 'g' }), bind({ keys: 'g g', after: true })]);
    expect(checkKeymap(km).filter((x) => x.kind === 'prefix')).toEqual([]);
  });
  it('still reports a prefix without after', () => {
    const km = m([bind({ keys: 'g' }), bind({ keys: 'g g' })]);
    expect(checkKeymap(km).some((x) => x.kind === 'prefix')).toBe(true);
  });
  it('still reports the same key twice with after', () => {
    const km = m([bind({ keys: 'g g' }), bind({ keys: 'g g', after: true })]);
    expect(checkKeymap(km).some((x) => x.kind === 'same')).toBe(true);
  });
});

describe('checkKeymap inFields', () => {
  const m = (bindings: any[]) =>
    defineKeymap({ views: ['a', 'b'], modes: { normal: {}, edit: { enter: 'e' } }, bindings });
  const bind = (over: object) => ({ keys: 'j', modes: ['normal'], help: 'x', run, ...over });
  const esc = (over: object) => bind({ keys: 'Escape', ...over });
  it('do not clash with the same key in a mode, whether or not they list modes', () => {
    expect(checkKeymap(m([esc({}), esc({ inFields: true })]))).toEqual([]);
    expect(checkKeymap(m([esc({}), esc({ inFields: true, modes: [] })]))).toEqual([]);
  });
  it('clash with another inFields binding on the same key, once per view and vim state', () => {
    const c = checkKeymap(m([esc({ inFields: true }), esc({ inFields: true, modes: [] })]));
    expect(c.every((x) => x.typing && x.kind === 'same')).toBe(true);
    expect(c.filter((x) => x.view === 'a' && x.vim)).toHaveLength(1);
  });
  it('report a sequence that starts another inFields binding', () => {
    const c = checkKeymap(m([bind({ inFields: true }), bind({ inFields: true, keys: 'j k' })]));
    expect(c.some((x) => x.typing && x.kind === 'prefix')).toBe(true);
  });
  it('keep a mode clash as a not-typing finding', () => {
    const c = checkKeymap(m([bind({}), bind({})]));
    expect(c.length).toBeGreaterThan(0);
    expect(c.every((x) => !x.typing)).toBe(true);
  });
});
