import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { useVimState } from './context';
import { VimKeys } from './VimKeys';

const State = () => {
  const s = useVimState();
  return (
    <output aria-label="state">{`${s.mode}|${s.count}|${s.pending ? 'pending' : 'free'}`}</output>
  );
};
const state = () => screen.getByLabelText('state').textContent;

describe('blocked', () => {
  it('runs nothing while blocked, clears a count, keeps the mode and a pending confirm', async () => {
    let blocked = false;
    const next = vi.fn();
    const merge = vi.fn();
    const km = defineKeymap({
      modes: { normal: {}, decide: { enter: 'd' } },
      bindings: [
        { keys: 'j', modes: ['normal'], help: 'next', count: true, run: (c) => next(c.count) },
        { keys: 'm', modes: ['decide'], help: 'merge', confirm: { prompt: 'Merge?' }, run: merge },
      ],
    });
    const user = userEvent.setup();
    render(
      <VimKeys keymap={km} host={{}} blocked={() => blocked}>
        <State />
      </VimKeys>,
    );
    await user.keyboard('3');
    expect(state()).toBe('normal|3|free');
    blocked = true;
    await user.keyboard('j');
    expect(next).not.toHaveBeenCalled();
    expect(state()).toBe('normal|0|free');
    blocked = false;
    await user.keyboard('dm');
    expect(state()).toBe('decide|0|pending');
    blocked = true;
    await user.keyboard('{Enter}{Escape}');
    expect(merge).not.toHaveBeenCalled();
    expect(state()).toBe('decide|0|pending');
    blocked = false;
    await user.keyboard('{Enter}');
    expect(merge).toHaveBeenCalledTimes(1);
    expect(state()).toBe('decide|0|free');
  });
});

describe('yieldTo', () => {
  const setup = (yieldTo: string) => {
    const open = vi.fn();
    const next = vi.fn();
    const km = defineKeymap({
      modes: { normal: {} },
      bindings: [
        { keys: 'Enter', modes: ['normal'], when: 'always', help: 'open', run: open },
        { keys: 'j', modes: ['normal'], help: 'next', run: next },
      ],
    });
    const ui = (
      <VimKeys keymap={km} host={{}} yieldTo={yieldTo}>
        <button>ok</button>
        <button data-grid>cell</button>
        <div tabIndex={0} aria-label="d" />
      </VimKeys>
    );
    return { open, next, ui };
  };

  it('leaves Enter to a button matching yieldTo and does not prevent it', async () => {
    const { open, ui } = setup('button, a');
    const user = userEvent.setup();
    render(ui);
    const seen: boolean[] = [];
    document.addEventListener('keydown', (e) => seen.push(e.defaultPrevented), { once: true });
    screen.getByText('ok').focus();
    await user.keyboard('{Enter}');
    expect(seen).toEqual([false]);
    expect(open).not.toHaveBeenCalled();
    screen.getByLabelText('d').focus();
    await user.keyboard('{Enter}');
    expect(open).toHaveBeenCalledTimes(1);
  });
  it('does not affect other keys when yieldTo matches', async () => {
    const { next, ui } = setup('button, a');
    const user = userEvent.setup();
    render(ui);
    screen.getByText('ok').focus();
    await user.keyboard('j');
    expect(next).toHaveBeenCalledTimes(1);
  });
  it('lets the selector exclude elements', async () => {
    const { open, ui } = setup('button:not([data-grid])');
    const user = userEvent.setup();
    render(ui);
    screen.getByText('cell').focus();
    await user.keyboard('{Enter}');
    expect(open).toHaveBeenCalledTimes(1);
  });
});
