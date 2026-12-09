import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { VimKeys } from './VimKeys';

// test-setup.ts adds no isContentEditable shim, so this is what a plain jsdom project gets.
describe('plain jsdom without isContentEditable', () => {
  const setup = () => {
    const next = vi.fn();
    const km = defineKeymap({
      modes: { normal: {} },
      bindings: [{ keys: 'j', modes: ['normal'], help: 'next', run: next }],
    });
    render(
      <VimKeys keymap={km} host={{}}>
        <input aria-label="f" />
        <div contentEditable aria-label="rich" suppressContentEditableWarning />
        <div contentEditable="false" aria-label="locked" suppressContentEditableWarning />
      </VimKeys>,
    );
    return next;
  };

  it('has no isContentEditable to start with', () => {
    expect('isContentEditable' in document.createElement('div')).toBe(false);
  });
  it('fires a key', async () => {
    const next = setup();
    await userEvent.setup().keyboard('j');
    expect(next).toHaveBeenCalledOnce();
  });
  it('still treats a contenteditable element as a field and an input as one', async () => {
    const next = setup();
    const user = userEvent.setup();
    screen.getByLabelText('rich').focus();
    await user.keyboard('j');
    expect(next).not.toHaveBeenCalled();
    screen.getByLabelText('f').focus();
    await user.keyboard('j');
    expect(next).not.toHaveBeenCalled();
  });
  it('does not treat contenteditable=false as a field', async () => {
    const next = setup();
    const locked = screen.getByLabelText('locked');
    locked.tabIndex = 0;
    locked.focus();
    await userEvent.setup().keyboard('j');
    expect(next).toHaveBeenCalledOnce();
  });
});
