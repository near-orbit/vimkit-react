import { getHotkeyManager } from '@tanstack/react-hotkeys';
import { render, renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { useVimKeys } from './useVimKeys';

const setup = () => {
  const next = vi.fn();
  const keymap = defineKeymap({
    views: ['a', 'b'],
    modes: { normal: {} },
    bindings: [
      { keys: 'j', modes: ['normal'], views: ['a'], help: 'next a', command: 'next' },
      { keys: 'j', modes: ['normal'], views: ['b'], help: 'next b', command: 'other' },
    ],
  });
  return { keymap, next, commands: { next, other: vi.fn() } };
};
const registered = () => getHotkeyManager().registrations.state.size;

afterEach(() => vi.restoreAllMocks());

describe('useVimKeys', () => {
  it('runs a command with no provider, inside renderHook', async () => {
    const { keymap, next, commands } = setup();
    const user = userEvent.setup();
    renderHook(() => useVimKeys({ keymap, host: {}, commands, view: 'a' }));
    await user.keyboard('j');
    expect(next).toHaveBeenCalledOnce();
  });

  it('returns the machine, state, label and rows', () => {
    const { keymap, commands } = setup();
    const { result } = renderHook(() => useVimKeys({ keymap, host: {}, commands, view: 'a' }));
    expect(result.current.state.mode).toBe('normal');
    expect(result.current.label).toBe('NORMAL');
    expect(result.current.rows.map((r) => r.help)).toEqual(['next a']);
  });

  it('registers no TanStack hotkey while disabled', async () => {
    const { keymap, next, commands } = setup();
    const user = userEvent.setup();
    const before = registered();
    const { rerender } = renderHook(
      ({ enabled }) => useVimKeys({ keymap, host: {}, commands, view: 'a', enabled }),
      { initialProps: { enabled: false } },
    );
    expect(registered()).toBe(before);
    await user.keyboard('j');
    expect(next).not.toHaveBeenCalled();
    rerender({ enabled: true });
    expect(registered()).toBeGreaterThan(before);
  });

  it('lets two hooks in different views mount without a duplicate-registration warning', () => {
    const { keymap, commands } = setup();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Both = () => {
      useVimKeys({ keymap, host: {}, commands, view: 'a' });
      useVimKeys({ keymap, host: {}, commands, view: 'b' });
      return null;
    };
    render(<Both />);
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });
});
