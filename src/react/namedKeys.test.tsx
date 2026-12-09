import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { VimKeys } from './VimKeys';

/** Lowercase notation name, then what user-event types for that key. */
const KEYS = [
  ['arrowleft', '{ArrowLeft}'],
  ['arrowright', '{ArrowRight}'],
  ['arrowup', '{ArrowUp}'],
  ['arrowdown', '{ArrowDown}'],
  ['home', '{Home}'],
  ['end', '{End}'],
  ['pageup', '{PageUp}'],
  ['pagedown', '{PageDown}'],
  ['backspace', '{Backspace}'],
  ['delete', '{Delete}'],
  ['escape', '{Escape}'],
  ['enter', '{Enter}'],
  ['space', ' '],
  ['tab', '{Tab}'],
] as const;

describe('lowercase named keys in a rendered VimKeys', () => {
  it.each(KEYS)('%s fires', async (name, typed) => {
    const run = vi.fn();
    const km = defineKeymap({
      modes: { normal: {} },
      bindings: [{ keys: name, modes: ['normal'], help: name, run }],
    });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<VimKeys keymap={km} host={{}} />);
    await userEvent.setup().keyboard(typed);
    expect(run).toHaveBeenCalledOnce();
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('ArrowLeft as written still fires', async () => {
    const run = vi.fn();
    const km = defineKeymap({
      modes: { normal: {} },
      bindings: [{ keys: 'ArrowLeft', modes: ['normal'], help: 'back', run }],
    });
    render(<VimKeys keymap={km} host={{}} />);
    await userEvent.setup().keyboard('{ArrowLeft}');
    expect(run).toHaveBeenCalledOnce();
  });
});
