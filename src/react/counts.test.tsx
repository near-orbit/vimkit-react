import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { VimKeys } from './VimKeys';

const setup = () => {
  const next = vi.fn();
  const rate = vi.fn();
  const km = defineKeymap({
    modes: { normal: {} },
    bindings: [
      { keys: 'j', modes: ['normal'], help: 'next', count: true, run: (c) => next(c.count) },
      { keys: '1', modes: ['normal'], help: 'rate', run: (c) => rate(c.key) },
    ],
  });
  return { next, rate, ui: <VimKeys keymap={km} host={{}} /> };
};

describe('counts and digits', () => {
  it('passes a typed count to a counted binding, including two digits and a zero', async () => {
    const { next, ui } = setup();
    const user = userEvent.setup();
    render(ui);
    await user.keyboard('3j');
    await user.keyboard('2');
    await user.keyboard('0');
    await user.keyboard('j');
    await user.keyboard('j');
    expect(next.mock.calls).toEqual([[3], [20], [1]]);
  });
  it('lets a binding on a digit win when no count has begun', async () => {
    const { next, rate, ui } = setup();
    const user = userEvent.setup();
    render(ui);
    await user.keyboard('1');
    await user.keyboard('j');
    expect(rate.mock.calls).toEqual([['1']]);
    expect(next.mock.calls).toEqual([[1]]);
  });
  it('continues an existing count with a digit that also has a binding', async () => {
    const { next, rate, ui } = setup();
    const user = userEvent.setup();
    render(ui);
    await user.keyboard('21j');
    expect(next.mock.calls).toEqual([[21]]);
    expect(rate).not.toHaveBeenCalled();
  });
  it('does not prevent a digit nobody takes', async () => {
    const km = defineKeymap({
      modes: { normal: {} },
      bindings: [{ keys: 'x', modes: ['normal'], help: 'x', run: () => {} }],
    });
    const user = userEvent.setup();
    render(<VimKeys keymap={km} host={{}} />);
    const seen: boolean[] = [];
    document.addEventListener('keydown', (e) => seen.push(e.defaultPrevented), { once: true });
    await user.keyboard('5');
    expect(seen).toEqual([false]);
  });
  it('never starts a count with zero', async () => {
    const { next, ui } = setup();
    const user = userEvent.setup();
    render(ui);
    await user.keyboard('0j');
    expect(next.mock.calls).toEqual([[1]]);
  });
  it('caps a count at 999', async () => {
    const { next, ui } = setup();
    const user = userEvent.setup();
    render(ui);
    await user.keyboard('2345j');
    await user.keyboard('92345j');
    expect(next.mock.calls).toEqual([[999], [999]]);
  });
});
