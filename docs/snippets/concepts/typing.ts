import { defineKeymap } from '@website_psychiatrist/vimkit-react';

export const keymap = defineKeymap({
  modes: { normal: {} },
  bindings: [
    // Live only while a field has focus, in any mode, so it names no mode.
    { keys: 'ctrl+Enter', modes: [], inFields: true, help: 'send', command: 'send' },
  ],
});
