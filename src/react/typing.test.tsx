import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { useVim } from './context';
import { isField } from './typing';
import { VimKeys } from './VimKeys';

const keymapOf = (next: () => void, save: () => void) =>
  defineKeymap({
    modes: { normal: {} },
    bindings: [
      { keys: 'j', modes: ['normal'], help: 'next', run: next },
      { keys: 'Enter', modes: ['normal'], help: 'save', inFields: true, run: save },
    ],
  });
const Rows = () => (
  <output aria-label="rows">
    {useVim()
      .rows.map((r) => r.help)
      .join(',')}
  </output>
);
const Probe = () => {
  const v = useVim();
  return <output aria-label="probe">{`${v.label}|${v.state.typing}`}</output>;
};

const setup = () => {
  const next = vi.fn();
  const save = vi.fn();
  const km = keymapOf(next, save);
  const ui = (
    <VimKeys keymap={km} host={{}}>
      <Probe />
      <Rows />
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
  it('stops typing when the focused field is removed from the page without a blur', async () => {
    const { next, save } = setup();
    const user = userEvent.setup();
    const Removable = ({ shown }: { shown: boolean }) => (
      <VimKeys keymap={km()} host={{}}>
        <Probe />
        {shown && <input aria-label="gone" />}
      </VimKeys>
    );
    const km = () => keymapOf(next, save);
    const { rerender } = render(<Removable shown />);
    screen.getByLabelText('gone').focus();
    expect(await screen.findByText('INSERT|true')).toBeTruthy();
    rerender(<Removable shown={false} />);
    await user.keyboard('j{Enter}');
    expect(next).toHaveBeenCalledTimes(1);
    expect(save).not.toHaveBeenCalled();
    expect(await screen.findByText('NORMAL|false')).toBeTruthy();
  });
  it('decides at key time, not from the last focus event', async () => {
    const { next, ui } = setup();
    const user = userEvent.setup();
    render(ui);
    const field = document.createElement('input'); // outside React, so its removal cannot be a React unmount
    document.body.append(field);
    field.focus();
    expect(await screen.findByText('INSERT|true')).toBeTruthy();
    field.remove();
    await user.keyboard('j');
    expect(next).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('NORMAL|false')).toBeTruthy();
  });
  it('lists the inFields rows while typing and the others otherwise', async () => {
    const { ui } = setup();
    render(ui);
    expect(screen.getByLabelText('rows').textContent).toBe('next');
    screen.getByLabelText('f').focus();
    await screen.findByText('INSERT|true');
    expect(screen.getByLabelText('rows').textContent).toBe('save');
  });
  it('registers and lists an inFields binding that names no mode', async () => {
    const blur = vi.fn();
    const km = defineKeymap({
      modes: { normal: {}, edit: { enter: 'e' } },
      bindings: [
        { keys: 'Escape', modes: [], inFields: true, help: 'blur', run: blur },
        { keys: 'Escape', modes: ['normal'], help: 'clear', run: () => {} },
      ],
    });
    const user = userEvent.setup();
    render(
      <VimKeys keymap={km} host={{}}>
        <Rows />
        <input aria-label="f" />
      </VimKeys>,
    );
    await user.keyboard('e');
    screen.getByLabelText('f').focus();
    await screen.findByText('blur');
    await user.keyboard('{Escape}');
    expect(blur).toHaveBeenCalledOnce();
  });
});
