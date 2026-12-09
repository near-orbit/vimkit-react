import { fireEvent, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { VimKeys } from './VimKeys';

const setup = () => {
  const last = vi.fn();
  const first = vi.fn();
  const both = vi.fn();
  const back = vi.fn();
  const km = defineKeymap({
    modes: { normal: {} },
    bindings: [
      { keys: 'G', modes: ['normal'], help: 'last', run: last },
      { keys: 'g', modes: ['normal'], help: 'first', run: first },
      { keys: 'g G', modes: ['normal'], help: 'both', run: both },
      { keys: 'shift+ArrowLeft', modes: ['normal'], help: 'back', run: back },
    ],
  });
  render(<VimKeys keymap={km} host={{}} />);
  return { last, first, both, back };
};
const press = (init: KeyboardEventInit) => fireEvent.keyDown(document.body, init);

describe('single letters match by event.key', () => {
  it('user.keyboard G fires G and not g', async () => {
    const { last, first } = setup();
    await userEvent.setup().keyboard('G');
    expect([last.mock.calls.length, first.mock.calls.length]).toEqual([1, 0]);
  });
  it('user.keyboard g fires g and not G', async () => {
    const { last, first } = setup();
    await userEvent.setup().keyboard('g');
    expect([last.mock.calls.length, first.mock.calls.length]).toEqual([0, 1]);
  });
  it('a synthetic G without the Shift flag fires G', () => {
    const { last, first } = setup();
    press({ key: 'G', code: 'KeyG', shiftKey: false });
    expect([last.mock.calls.length, first.mock.calls.length]).toEqual([1, 0]);
  });
  it('Caps Lock (key G, no Shift) fires G and not g', () => {
    const { last, first } = setup();
    press({ key: 'G', code: 'KeyG', modifierCapsLock: true });
    expect([last.mock.calls.length, first.mock.calls.length]).toEqual([1, 0]);
  });
  it('Shift held with key G fires G', () => {
    const { last } = setup();
    press({ key: 'G', code: 'KeyG', shiftKey: true });
    expect(last).toHaveBeenCalledOnce();
  });
  it('matches uppercase inside a sequence and rejects the other case', async () => {
    const { both } = setup();
    const user = userEvent.setup();
    await user.keyboard('gG');
    expect(both).toHaveBeenCalledOnce();
    await user.keyboard('gg');
    expect(both).toHaveBeenCalledOnce();
  });
  it('keeps shift+arrowleft needing the Shift modifier', () => {
    const { back } = setup();
    press({ key: 'ArrowLeft', code: 'ArrowLeft' });
    expect(back).not.toHaveBeenCalled();
    press({ key: 'ArrowLeft', code: 'ArrowLeft', shiftKey: true });
    expect(back).toHaveBeenCalledOnce();
  });
});
