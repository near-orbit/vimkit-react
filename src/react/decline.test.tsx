import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { VimKeys } from './VimKeys';

const setup = () => {
  const last = vi.fn();
  const km = defineKeymap({
    modes: { normal: {} },
    bindings: [
      {
        keys: 'G',
        modes: ['normal'],
        help: 'last',
        count: true,
        run: (c) => last(c.count, c.counted),
      },
      { keys: 'x', modes: ['normal'], help: 'declines', run: () => false },
      { keys: 'y', modes: ['normal'], help: 'handles', run: () => {} },
    ],
  });
  const seen: KeyboardEvent[] = [];
  const spy = (e: KeyboardEvent) => seen.push(e);
  return { last, km, seen, spy };
};

describe('counted and declining handlers', () => {
  it('G is not counted and 1G is', async () => {
    const { last, km } = setup();
    const user = userEvent.setup();
    render(<VimKeys keymap={km} host={{}} />);
    await user.keyboard('G1G');
    expect(last.mock.calls).toEqual([
      [1, false],
      [1, true],
    ]);
  });
  it('a handler that returns false leaves the key to the browser; others prevent it', async () => {
    const { km, seen, spy } = setup();
    document.addEventListener('keydown', spy);
    const user = userEvent.setup();
    render(<VimKeys keymap={km} host={{}} />);
    await user.keyboard('xy');
    document.removeEventListener('keydown', spy);
    expect(seen.map((e) => [e.key, e.defaultPrevented])).toEqual([
      ['x', false],
      ['y', true],
    ]);
  });
});
