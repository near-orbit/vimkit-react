import { defineKeymap } from '@vimkit/react';

export const keymap = defineKeymap({
  modes: { normal: {} },
  bindings: [{ keys: 'j', alt: ['ArrowDown'], modes: ['normal'], help: 'next', command: 'down' }],
});
