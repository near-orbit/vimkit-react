import { defineKeymap } from '@vimkit/react';

export const keymap = defineKeymap({
  home: 'normal', // optional; 'normal' is the default
  views: ['list'],
  modes: { normal: {}, decide: { enter: 'd', label: 'decide' } },
  bindings: [{ keys: 'j', modes: ['normal'], help: 'next', command: 'down' }],
});
