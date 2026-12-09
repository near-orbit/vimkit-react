import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { useVimState } from './context';
import { VimKeys } from './VimKeys';

const mk = (over: Partial<{ top: () => void; next: () => void }> = {}) => {
  const next = over.next ?? vi.fn();
  const top = over.top ?? vi.fn();
  const km = defineKeymap({
    modes: { normal: {}, edit: { enter: 'e' } },
    bindings: [
      { keys: 'j', modes: ['normal'], help: 'next', run: (c) => next(c.count) },
      { keys: ['g', 'g'], modes: ['normal'], help: 'top', run: top },
    ],
  });
  return { km, next, top };
};
const Mode = () => <output aria-label="mode">{useVimState().mode}</output>;
const app = (km: any, enabled = true) => (
  <VimKeys keymap={km} host={{}} enabled={enabled}>
    <Mode />
    <input aria-label="field" />
    <div contentEditable aria-label="rich" suppressContentEditableWarning />
  </VimKeys>
);

describe('VimKeys', () => {
  it('runs a chord and a sequence', async () => {
    const { km, next, top } = mk();
    const user = userEvent.setup();
    render(app(km));
    await user.keyboard('j');
    await user.keyboard('gg');
    expect(next).toHaveBeenCalledWith(1);
    expect(top).toHaveBeenCalledTimes(1);
  });
  it('enters a mode on its enter key and leaves it on Escape', async () => {
    const { km } = mk();
    const user = userEvent.setup();
    render(app(km));
    await user.keyboard('e');
    expect(screen.getByLabelText('mode').textContent).toBe('edit');
    await user.keyboard('{Escape}');
    expect(screen.getByLabelText('mode').textContent).toBe('normal');
  });
  it('does not fire while typing in an input, and Escape only blurs it', async () => {
    const { km, next } = mk();
    const user = userEvent.setup();
    render(app(km));
    await user.keyboard('e');
    const field = screen.getByLabelText('field');
    field.focus();
    await user.keyboard('j{Escape}');
    expect(next).not.toHaveBeenCalled();
    expect(document.activeElement).not.toBe(field);
    expect(screen.getByLabelText('mode').textContent).toBe('edit');
    await user.keyboard('{Escape}');
    expect(screen.getByLabelText('mode').textContent).toBe('normal');
  });
  it('does not fire while typing in a contenteditable element', async () => {
    const { km, next } = mk();
    const user = userEvent.setup();
    render(app(km));
    screen.getByLabelText('rich').focus();
    await user.keyboard('j');
    expect(next).not.toHaveBeenCalled();
  });
  it('registers nothing when disabled', async () => {
    const { km, next } = mk();
    const user = userEvent.setup();
    render(app(km, false));
    await user.keyboard('j');
    expect(next).not.toHaveBeenCalled();
  });
  it('falls back to the home mode when the keymap loses the current mode', async () => {
    const { km } = mk();
    const user = userEvent.setup();
    const view = render(app(km));
    await user.keyboard('e');
    const smaller = defineKeymap({ modes: { normal: {} }, bindings: [] });
    view.rerender(app(smaller));
    expect(screen.getByLabelText('mode').textContent).toBe('normal');
  });
});
