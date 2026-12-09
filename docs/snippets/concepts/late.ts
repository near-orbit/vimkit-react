import { defineKeymap } from '@website_psychiatrist/vimkit-react';

export const keymap = defineKeymap({
  modes: { normal: {} },
  bindings: [
    // Runs after other handlers have had the key; skipped when one called preventDefault.
    { keys: 'Enter', modes: ['normal'], late: true, when: 'always', help: 'open', command: 'open' },
  ],
});
