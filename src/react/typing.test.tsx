import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { useVim } from './context';
import { isField } from './typing';
import { VimKeys } from './VimKeys';

const setup = () => {
  const next = vi.fn();
  const save = vi.fn();
  const km = defineKeymap({
    modes: { normal: {} },
    bindings: [
      { keys: 'j', modes: ['normal'], help: 'next', run: next },
      { keys: 'Enter', modes: ['normal'], help: 'save', inFields: true, run: save },
    ],
  });
  const Probe = () => {
    const v = useVim();
    return <output aria-label="probe">{`${v.label}|${v.state.typing}`}</output>;
  };
  const ui = (
    <VimKeys keymap={km} host={{}}>
      <Probe />
      <input aria-label="f" />
      <div contentEditable aria-label="rich" suppressContentEditableWarning />
    </VimKeys>
  );
  return { next, save, ui };
};

describe('typing', () => {
  it('fires an inFields binding in an input and a normal one only outside', async () => {
    const { next, save, ui } = setup();
    const user = userEvent.setup();
    render(ui);
    await user.keyboard('{Enter}');
    expect(save).not.toHaveBeenCalled();
    screen.getByLabelText('f').focus();
    await user.keyboard('j{Enter}');
    expect(next).not.toHaveBeenCalled();
    expect(save).toHaveBeenCalledTimes(1);
  });
  it('does not count checkboxes, radios, buttons and ranges as fields', () => {
    for (const type of ['checkbox', 'radio', 'button', 'submit', 'range']) {
      const el = document.createElement('input');
      el.type = type;
      expect(isField(el)).toBe(false);
    }
    for (const tag of ['textarea', 'select'])
      expect(isField(document.createElement(tag))).toBe(true);
    const text = document.createElement('input');
    text.type = 'text';
    expect(isField(text)).toBe(true);
    expect(isField(null)).toBe(false);
  });
  it('treats a contenteditable element as a field', async () => {
    const { ui } = setup();
    render(ui);
    screen.getByLabelText('rich').focus();
    expect(await screen.findByText('INSERT|true')).toBeTruthy();
  });
  it('says INSERT while typing and the mode name after blur', async () => {
    const { ui } = setup();
    const user = userEvent.setup();
    render(ui);
    expect(screen.getByLabelText('probe').textContent).toBe('NORMAL|false');
    screen.getByLabelText('f').focus();
    expect(await screen.findByText('INSERT|true')).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(await screen.findByText('NORMAL|false')).toBeTruthy();
  });
});
