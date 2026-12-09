import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { useVimState } from './context';
import { VimKeys } from './VimKeys';

const setup = () => {
  const merged = vi.fn();
  const km = defineKeymap({
    modes: { a: {}, b: { enter: 'b' }, c: {} },
    home: 'a',
    bindings: [
      { keys: 'm', modes: ['a', 'b'], help: 'merge', confirm: { prompt: 'Merge?' }, run: merged },
    ],
  });
  const Mode = () => <output aria-label="mode">{useVimState().mode}</output>;
  return { km, merged, Mode };
};

describe('controlled mode', () => {
  it('asks the host to change mode and waits for the prop', async () => {
    const { km, Mode } = setup();
    const onModeChange = vi.fn();
    const user = userEvent.setup();
    const ui = (mode: string) => (
      <VimKeys keymap={km} host={{}} mode={mode} onModeChange={onModeChange}>
        <Mode />
      </VimKeys>
    );
    const { rerender } = render(ui('a'));
    await user.keyboard('b');
    expect(onModeChange).toHaveBeenCalledWith('b');
    expect(screen.getByLabelText('mode').textContent).toBe('a');
    rerender(ui('b'));
    expect(screen.getByLabelText('mode').textContent).toBe('b');
    await user.keyboard('{Escape}');
    expect(onModeChange).toHaveBeenLastCalledWith('a');
    expect(screen.getByLabelText('mode').textContent).toBe('b');
  });
  it('lets the host own the mode through state', async () => {
    const { km, Mode } = setup();
    const user = userEvent.setup();
    const Host = () => {
      const [mode, setMode] = useState('a');
      return (
        <VimKeys keymap={km} host={{}} mode={mode} onModeChange={setMode}>
          <Mode />
        </VimKeys>
      );
    };
    render(<Host />);
    await user.keyboard('b');
    expect(screen.getByLabelText('mode').textContent).toBe('b');
    await user.keyboard('{Escape}');
    expect(screen.getByLabelText('mode').textContent).toBe('a');
  });
  it('still confirms', async () => {
    const { km, merged } = setup();
    const user = userEvent.setup();
    render(<VimKeys keymap={km} host={{}} mode="a" onModeChange={() => {}} />);
    await user.keyboard('m');
    expect(merged).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');
    expect(merged).toHaveBeenCalledOnce();
  });
});
