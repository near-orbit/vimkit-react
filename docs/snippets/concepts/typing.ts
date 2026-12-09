import { defineKeymap } from '@website_psychiatrist/vimkit-react';

export const keymap = defineKeymap({
  modes: { normal: {} },
  bindings: [
    // Runs while a text field has focus; every other binding is silent there.
    { keys: 'ctrl+Enter', modes: ['normal'], inFields: true, help: 'send', command: 'send' },
  ],
});
