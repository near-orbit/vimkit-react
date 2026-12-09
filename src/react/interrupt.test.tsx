import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { VimKeys } from './VimKeys';

const setup = () => {
  const next = vi.fn();
  const top = vi.fn();
  const sleep = vi.fn();
  const km = defineKeymap({
    modes: { normal: {} },
    bindings: [
      { keys: 'j', modes: ['normal'], help: 'next', count: true, run: (c) => next(c.count) },
      { keys: 'g g', modes: ['normal'], help: 'top', run: top },
      { keys: 'z z z', modes: ['normal'], help: 'sleep', run: sleep },
    ],
  });
  const state = { blocked: false, enabled: true };
  const ui = () => (
    <>
      <button>elsewhere</button>
      <VimKeys keymap={km} host={{}} enabled={state.enabled} blocked={() => state.blocked} />
    </>
  );
  return { next, top, sleep, state, ui };
};

describe('interruptions forget a count and a half-typed sequence', () => {
  it('a click forgets a count', async () => {
    const { next, ui } = setup();
    const user = userEvent.setup();
    render(ui());
    await user.keyboard('3');
    await user.click(screen.getByText('elsewhere'));
    await user.keyboard('j');
    expect(next.mock.calls).toEqual([[1]]);
  });
  it('a click forgets the first g of g g', async () => {
    const { top, ui } = setup();
    const user = userEvent.setup();
    render(ui());
    await user.keyboard('g');
    await user.click(screen.getByText('elsewhere'));
    await user.keyboard('g');
    expect(top).not.toHaveBeenCalled();
    await user.keyboard('g');
    expect(top).toHaveBeenCalledOnce();
  });
  it('a blocked key forgets a count', async () => {
    const { next, state, ui } = setup();
    const user = userEvent.setup();
    render(ui());
    await user.keyboard('3');
    state.blocked = true;
    await user.keyboard('j');
    state.blocked = false;
    await user.keyboard('j');
    expect(next.mock.calls).toEqual([[1]]);
  });
  it('a blocked key forgets a half-typed sequence', async () => {
    const { sleep, state, ui } = setup();
    const user = userEvent.setup();
    render(ui());
    await user.keyboard('z');
    state.blocked = true;
    await user.keyboard('z');
    state.blocked = false;
    await user.keyboard('z');
    expect(sleep).not.toHaveBeenCalled();
  });
  it('disabling forgets a count and a half-typed sequence', async () => {
    const { next, top, state, ui } = setup();
    const user = userEvent.setup();
    const { rerender } = render(ui());
    await user.keyboard('3g');
    state.enabled = false;
    rerender(ui());
    state.enabled = true;
    rerender(ui());
    await user.keyboard('g');
    expect(top).not.toHaveBeenCalled();
    await user.keyboard('j');
    expect(next.mock.calls).toEqual([[1]]);
  });
});
