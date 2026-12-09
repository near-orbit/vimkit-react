import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { defineKeymap } from '../core';
import { VimKeys } from './VimKeys';

it('a capital G does not eat the first step of a following g g', async () => {
  const last = vi.fn();
  const first = vi.fn();
  const km = defineKeymap({
    modes: { normal: {} },
    bindings: [
      { keys: 'shift+g', modes: ['normal'], help: 'last', count: true, run: last },
      { keys: 'g g', modes: ['normal'], help: 'first', run: first },
    ],
  });
  render(<VimKeys keymap={km} host={{}} />);
  await userEvent.setup().keyboard('Ggg');
  expect([last.mock.calls.length, first.mock.calls.length]).toEqual([1, 1]);
});
