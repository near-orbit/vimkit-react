import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { checkKeymap, defineKeymap, VimKeys, whichKeyRows } from './index';

interface Host {
  move(n: number): void;
  merge(): void;
}

// docs/snippets/readme/pitch.tsx is a shorter variation of this keymap.
const keymap = defineKeymap<Host>({
  views: ['list', 'detail'],
  modes: { normal: {}, decide: { enter: 'd' } },
  bindings: [
    {
      keys: 'j',
      alt: ['ArrowDown'],
      modes: ['normal'],
      help: 'next',
      count: true,
      run: (c) => c.host.move(c.count),
    },
    { keys: 'g g', modes: ['normal'], views: ['list'], help: 'first', run: (c) => c.host.move(-1) },
    {
      keys: 'Enter',
      modes: ['normal'],
      when: 'always',
      views: ['list'],
      help: 'open',
      command: 'open',
    },
    { keys: '1', modes: ['normal'], when: 'plain', help: 'rate 1', command: 'rate' },
    {
      keys: 'm',
      modes: ['decide'],
      help: 'merge',
      confirm: { prompt: 'Merge?' },
      run: (c) => c.host.merge(),
    },
  ],
});

describe('README example keymap', () => {
  it('has no conflicts', () => {
    expect(checkKeymap(keymap, { commands: ['open', 'rate'] })).toEqual([]);
  });
  it('lists the merge row in decide mode', () => {
    expect(whichKeyRows(keymap, 'decide')).toContainEqual(
      expect.objectContaining({ keys: 'm', help: 'merge' }),
    );
  });
  it('runs from the keyboard', async () => {
    const host = { move: vi.fn(), merge: vi.fn() };
    const open = vi.fn();
    const user = userEvent.setup();
    render(<VimKeys keymap={keymap} host={host} view="list" commands={{ open }} />);
    await user.keyboard('3j{Enter}');
    expect(host.move).toHaveBeenCalledWith(3);
    expect(open).toHaveBeenCalledTimes(1);
  });
});
