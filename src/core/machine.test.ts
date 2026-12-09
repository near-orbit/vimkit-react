import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from './keymap';
import { COUNT_MAX, createMachine } from './machine';

const setup = () => {
  const seen: number[] = [];
  const merged = vi.fn();
  const km = defineKeymap<{ id: string }>({
    modes: { normal: {}, edit: { enter: 'e' }, decide: { enter: 'd' } },
    bindings: [
      { keys: 'j', modes: ['normal'], help: 'next', run: (c) => seen.push(c.count) },
      { keys: 'n', modes: ['normal'], help: 'new', count: false, run: (c) => seen.push(c.count) },
      { keys: 'm', modes: ['decide'], help: 'merge', confirm: { prompt: 'Merge?' }, run: merged },
    ],
  });
  return { m: createMachine(km, () => ({ id: 'host' })), km, seen, merged };
};

describe('machine', () => {
  it('starts in the home mode with no count', () => {
    expect(setup().m.state()).toEqual({ mode: 'normal', count: 0, pending: null });
  });
  it('builds a count from digits, ignores a lone zero, and caps it', () => {
    const { m } = setup();
    m.digit(0);
    expect(m.state().count).toBe(0);
    m.digit(1);
    m.digit(0);
    expect(m.state().count).toBe(10);
    m.digit(9);
    m.digit(9);
    m.digit(9);
    expect(m.state().count).toBe(COUNT_MAX);
  });
  it('passes the count to a binding once, then clears it', () => {
    const { m, km, seen } = setup();
    m.digit(3);
    m.fire(km.bindings[0]!);
    m.fire(km.bindings[0]!);
    expect(seen).toEqual([3, 1]);
    expect(m.state().count).toBe(0);
  });
  it('lets count:false ignore and clear the count', () => {
    const { m, km, seen } = setup();
    m.digit(5);
    m.fire(km.bindings[1]!);
    expect(seen).toEqual([1]);
    expect(m.state().count).toBe(0);
  });
  it('ignores digits outside the home mode', () => {
    const { m } = setup();
    m.enter('edit');
    m.digit(4);
    expect(m.state().count).toBe(0);
  });
  it('clears a count when the mode changes', () => {
    const { m } = setup();
    m.digit(7);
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
    m.digit(1);
    off();
    m.digit(2);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
