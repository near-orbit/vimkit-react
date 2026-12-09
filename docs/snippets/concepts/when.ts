import { defineKeymap } from '@website_psychiatrist/vimkit-react';

export const keymap = defineKeymap({
  modes: { normal: {} },
  bindings: [
    // Live with the vim setting on (the default for `when`).
    { keys: 'j', modes: ['normal'], help: 'next', command: 'down' },
    // Live only with it off, so the arrows still work for people who turn vim keys off.
    { keys: 'ArrowDown', modes: ['normal'], when: 'plain', help: 'next', command: 'down' },
    // Live in both.
    { keys: 'Enter', modes: ['normal'], when: 'always', help: 'open', command: 'open' },
  ],
});
