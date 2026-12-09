import { describe, expect, it } from 'vitest';
import { checkKeymap, defineKeymap, whichKeyRows } from './index';

// The README quotes this keymap.
const keymap = defineKeymap<{ move(n: number): void; top(): void; merge(): void }>({
  modes: { normal: {}, edit: { enter: 'e' }, decide: { enter: 'd' } },
  bindings: [
    { keys: 'j', modes: ['normal'], help: 'next', run: (c) => c.host.move(c.count) },
    { keys: 'k', modes: ['normal'], help: 'previous', run: (c) => c.host.move(-c.count) },
    { keys: ['g', 'g'], modes: ['normal'], help: 'first', run: (c) => c.host.top() },
    {
      keys: 'm',
      modes: ['decide'],
      help: 'merge',
      confirm: { prompt: 'Merge and publish?' },
      run: (c) => c.host.merge(),
    },
  ],
});

describe('README example keymap', () => {
  it('has no conflicts', () => {
    expect(checkKeymap(keymap)).toEqual([]);
  });
  it('lists the merge row in decide mode', () => {
    expect(whichKeyRows(keymap, 'decide')).toContainEqual({ keys: 'm', help: 'merge' });
  });
});
