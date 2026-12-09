import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from './keymap';
import { COUNT_MAX, createMachine } from './machine';

const setup = () => {
  const seen: number[] = [];
  const merged = vi.fn();
  const km = defineKeymap<{ id: string }>({
    modes: { normal: {}, edit: { enter: 'e' }, decide: { enter: 'd' } },
    bindings: [
      {
        keys: 'j',
        modes: ['normal'],
        help: 'next',
        count: true,
        run: (c) => void seen.push(c.count),
      },
      { keys: 'n', modes: ['normal'], help: 'new', run: (c) => void seen.push(c.count) },
      { keys: 'm', modes: ['decide'], help: 'merge', confirm: { prompt: 'Merge?' }, run: merged },
    ],
  });
  return { m: createMachine(km, () => ({ id: 'host' })), km, seen, merged };
};

describe('machine', () => {
  it('starts in the home mode with no count', () => {
    expect(setup().m.state()).toEqual({ mode: 'normal', count: 0, pending: null, typing: false });
  });
  it('builds a count from digits, ignores a lone zero, and caps it', () => {
    const { m } = setup();
    m.digit(0, { startsCount: true });
    expect(m.state().count).toBe(0);
    m.digit(1, { startsCount: true });
    m.digit(0, { startsCount: true });
    expect(m.state().count).toBe(10);
    m.digit(9, { startsCount: true });
    m.digit(9, { startsCount: true });
    m.digit(9, { startsCount: true });
    expect(m.state().count).toBe(COUNT_MAX);
  });
  it('passes the count to a binding once, then clears it', () => {
    const { m, km, seen } = setup();
    m.digit(3, { startsCount: true });
    m.fire(km.bindings[0]!);
    m.fire(km.bindings[0]!);
    expect(seen).toEqual([3, 1]);
    expect(m.state().count).toBe(0);
  });
  it('ignores and clears the count for a binding that is not counted', () => {
    const { m, km, seen } = setup();
    m.digit(5, { startsCount: true });
    m.fire(km.bindings[1]!);
    expect(seen).toEqual([1]);
    expect(m.state().count).toBe(0);
  });
  it('starts a count only when told a counted binding is live', () => {
    const { m } = setup();
    expect(m.digit(3, { startsCount: false })).toBe(false);
    expect(m.state().count).toBe(0);
    expect(m.digit(3, { startsCount: true })).toBe(true);
    expect(m.digit(0, { startsCount: false })).toBe(true); // continues 3 -> 30
    expect(m.state().count).toBe(30);
  });
  it('never starts a count with zero', () => {
    const { m } = setup();
    expect(m.digit(0, { startsCount: true })).toBe(false);
  });
  it('counts in any mode when asked to', () => {
    const { m } = setup();
    m.enter('edit');
    expect(m.digit(2, { startsCount: true })).toBe(true);
    expect(m.state().count).toBe(2);
  });
  it('passes the pressed key to the binding', () => {
    const seen: string[] = [];
    const km = defineKeymap({
      modes: { normal: {} },
      bindings: [{ keys: '1', modes: ['normal'], help: 'rate', run: (c) => void seen.push(c.key) }],
    });
    const m = createMachine(km, () => ({}));
    m.fire(km.bindings[0]!, '1');
    m.fire(km.bindings[0]!);
    expect(seen).toEqual(['1', '1']);
  });
  it('tracks typing without changing the mode', () => {
    const { m } = setup();
    m.enter('edit');
    m.setTyping(true);
    expect(m.state()).toMatchObject({ mode: 'edit', typing: true });
    m.setTyping(false);
    expect(m.state().typing).toBe(false);
  });
  it('keeps typing across a mode change and a reset', () => {
    const { m } = setup();
    m.setTyping(true);
    m.enter('edit');
    m.reset();
    expect(m.state().typing).toBe(true);
  });
  it('clears a count on demand and ignores a digit while a confirm is pending', () => {
    const { m, km } = setup();
    m.digit(4, { startsCount: true });
    m.clearCount();
    expect(m.state().count).toBe(0);
    m.enter('decide');
    m.fire(km.bindings[2]!);
    expect(m.digit(5, { startsCount: true })).toBe(false);
  });
  it('runs a confirmed binding with the key it was fired with', () => {
    const seen: string[] = [];
    const km = defineKeymap({
      modes: { normal: {} },
      bindings: [
        {
          keys: 'x',
          modes: ['normal'],
          help: 'x',
          confirm: { prompt: 'Sure?' },
          run: (c) => void seen.push(c.key),
        },
      ],
    });
    const m = createMachine(km, () => ({}));
    m.fire(km.bindings[0]!, 'y');
    m.accept();
    expect(seen).toEqual(['y']);
  });
  it('clears a count when the mode changes', () => {
    const { m } = setup();
    m.digit(7, { startsCount: true });
    m.enter('edit');
    expect(m.state()).toMatchObject({ mode: 'edit', count: 0 });
  });
  it('stays in a mode after an action until escape', () => {
    const { m, km, merged } = setup();
    m.enter('decide');
    m.fire(km.bindings[2]!);
    m.accept();
    expect(merged).toHaveBeenCalledTimes(1);
    expect(m.state().mode).toBe('decide');
    m.escape();
    expect(m.state().mode).toBe('normal');
  });
  it('asks before a confirm binding, runs on accept, and never twice', () => {
    const { m, km, merged } = setup();
    m.enter('decide');
    m.fire(km.bindings[2]!);
    expect(m.state().pending?.prompt).toBe('Merge?');
    expect(merged).not.toHaveBeenCalled();
    m.accept();
    m.accept();
    expect(merged).toHaveBeenCalledTimes(1);
    expect(m.state().pending).toBeNull();
  });
  it('cancels a pending confirm with escape without leaving the mode', () => {
    const { m, km, merged } = setup();
    m.enter('decide');
    m.fire(km.bindings[2]!);
    m.escape();
    expect(merged).not.toHaveBeenCalled();
    expect(m.state()).toMatchObject({ mode: 'decide', pending: null });
  });
  it('refuses an unknown mode', () => {
    const { m } = setup();
    m.enter('nope');
    expect(m.state().mode).toBe('normal');
  });
  it('notifies subscribers on change and stops after unsubscribe', () => {
    const { m } = setup();
    const fn = vi.fn();
    const off = m.subscribe(fn);
    m.digit(1, { startsCount: true });
    off();
    m.digit(2, { startsCount: true });
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it('tells a typed count from none, and returns false when a handler declines', () => {
    const seen: { count: number; counted: boolean }[] = [];
    const km = defineKeymap({
      modes: { normal: {} },
      bindings: [
        {
          keys: 'G',
          modes: ['normal'],
          help: 'last',
          count: true,
          run: ({ count, counted }) => void seen.push({ count, counted }),
        },
        { keys: 'x', modes: ['normal'], help: 'decline', run: () => false },
        { keys: 'y', modes: ['normal'], help: 'handle', run: () => {} },
      ],
    });
    const m = createMachine(km, () => ({}));
    m.fire(km.bindings[0]!);
    m.digit(1, { startsCount: true });
    m.fire(km.bindings[0]!);
    expect(seen).toEqual([
      { count: 1, counted: false },
      { count: 1, counted: true },
    ]);
    expect(m.fire(km.bindings[1]!)).toBe(false);
    expect(m.fire(km.bindings[2]!)).toBe(true);
  });
});
