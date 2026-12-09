import { defineKeymap } from '@website_psychiatrist/vimkit-react';

export const keymap = defineKeymap({
  modes: { normal: {} },
  bindings: [
    { keys: 'g g', modes: ['normal'], help: 'first row', command: 'top' },
    { keys: 'g t', modes: ['normal'], help: 'go to tasks', command: 'goTasks' },
    // `after` lets a sequence share its first key with a shorter binding on that key.
    { keys: 'g', modes: ['normal'], help: 'select group', command: 'group' },
    { keys: 'g d', modes: ['normal'], after: true, help: 'delete group', command: 'removeGroup' },
  ],
});
