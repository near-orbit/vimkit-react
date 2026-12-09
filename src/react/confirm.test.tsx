import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { useVimState } from './context';
import { VimKeys } from './VimKeys';

const setup = () => {
  const merge = vi.fn();
  const next = vi.fn();
  const km = defineKeymap({
    modes: { normal: {}, decide: { enter: 'd' } },
    bindings: [
      { keys: 'm', modes: ['decide'], help: 'merge', confirm: { prompt: 'Merge?' }, run: merge },
      { keys: 'j', modes: ['normal', 'decide'], help: 'next', run: next },
    ],
  });
  const Prompt = () => <output aria-label="prompt">{useVimState().pending?.prompt ?? ''}</output>;
  const ui = (enabled = true) => (
    <VimKeys keymap={km} host={{}} enabled={enabled}>
      <Prompt />
    </VimKeys>
  );
  return { merge, next, ui };
};

describe('confirm', () => {
  it('asks, then runs on Enter', async () => {
    const { merge, ui } = setup();
    const user = userEvent.setup();
    render(ui());
    await user.keyboard('dm');
    expect(screen.getByLabelText('prompt').textContent).toBe('Merge?');
    await user.keyboard('{Enter}');
    expect(merge).toHaveBeenCalledTimes(1);
  });
  it('swallows every other key while waiting', async () => {
    const { merge, next, ui } = setup();
    const user = userEvent.setup();
    render(ui());
    await user.keyboard('dmj');
    expect(next).not.toHaveBeenCalled();
    expect(merge).not.toHaveBeenCalled();
    expect(screen.getByLabelText('prompt').textContent).toBe('Merge?');
  });
  it('cancels on Escape and stays in the mode', async () => {
    const { merge, next, ui } = setup();
    const user = userEvent.setup();
    render(ui());
    await user.keyboard('dm{Escape}j');
    expect(merge).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });
  it('lets Ctrl and Meta chords through', async () => {
    const { ui } = setup();
    const user = userEvent.setup();
    render(ui());
    const seen: boolean[] = [];
    document.addEventListener('keydown', (e) => seen.push(e.defaultPrevented));
    await user.keyboard('dm{Control>}c{/Control}');
    expect(seen.at(-1)).toBe(false);
  });
  it('runs once when Enter is held', async () => {
    const { merge, ui } = setup();
    const user = userEvent.setup();
    render(ui());
    await user.keyboard('dm{Enter>3/}');
    expect(merge).toHaveBeenCalledTimes(1);
  });
  it('clears a pending confirm when disabled', async () => {
    const { merge, ui } = setup();
    const user = userEvent.setup();
    const view = render(ui());
    await user.keyboard('dm');
    view.rerender(ui(false));
    expect(screen.getByLabelText('prompt').textContent).toBe('');
    await user.keyboard('{Enter}');
    expect(merge).not.toHaveBeenCalled();
  });
});
