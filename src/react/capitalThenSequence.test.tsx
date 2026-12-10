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

// A file-catalog app's shape: `] u` starts with a key that has no case, which must not vouch for the capital's progress.
it('a capital G does not eat g g beside a sequence that starts with a bracket', async () => {
  const last = vi.fn();
  const first = vi.fn();
  const km = defineKeymap({
    modes: { normal: {} },
    bindings: [
      { keys: 'G', modes: ['normal'], help: 'last', run: last },
      { keys: 'g g', modes: ['normal'], help: 'first', run: first },
      { keys: '] u', modes: ['normal'], help: 'next unlabelled', run: vi.fn() },
    ],
  });
  render(<VimKeys keymap={km} host={{}} />);
  await userEvent.setup().keyboard('Ggg');
  expect([last.mock.calls.length, first.mock.calls.length]).toEqual([1, 1]);
});
