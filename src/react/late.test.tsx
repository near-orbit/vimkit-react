import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { VimKeys } from './VimKeys';

const setup = (opts: { late: boolean; blocked?: () => boolean }) => {
  const save = vi.fn();
  const km = defineKeymap({
    modes: { normal: {} },
    bindings: [
      {
        keys: 'Enter',
        modes: ['normal'],
        inFields: true,
        late: opts.late,
        help: 'save',
        run: save,
      },
    ],
  });
  const Picker = ({ takesEnter }: { takesEnter: boolean }) => (
    <input
      aria-label="picker"
      onKeyDown={(e) => {
        if (takesEnter && e.key === 'Enter') e.preventDefault();
      }}
    />
  );
  const ui = (takesEnter: boolean) => (
    <VimKeys keymap={km} host={{}} blocked={opts.blocked}>
      <Picker takesEnter={takesEnter} />
    </VimKeys>
  );
  return { save, ui };
};

const enterInPicker = async (ui: React.ReactElement) => {
  const user = userEvent.setup();
  render(ui);
  await user.click(screen.getByLabelText('picker'));
  await user.keyboard('{Enter}');
};

describe('late bindings', () => {
  it('do not run when a field handler prevented the key', async () => {
    const { save, ui } = setup({ late: true });
    await enterInPicker(ui(true));
    expect(save).not.toHaveBeenCalled();
  });
  it('run when no handler prevented the key', async () => {
    const { save, ui } = setup({ late: true });
    await enterInPicker(ui(false));
    expect(save).toHaveBeenCalledOnce();
  });
  it('are not skipped when the binding is not late', async () => {
    const { save, ui } = setup({ late: false });
    await enterInPicker(ui(true));
    expect(save).toHaveBeenCalledOnce();
  });
  it('still obey blocked', async () => {
    const { save, ui } = setup({ late: true, blocked: () => true });
    await enterInPicker(ui(false));
    expect(save).not.toHaveBeenCalled();
  });
});
