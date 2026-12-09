import { defineKeymap } from '@website_psychiatrist/vimkit-react';

export const keymap = defineKeymap({
  views: ['list', 'detail'],
  modes: { normal: {} },
  bindings: [
    { keys: 'j', modes: ['normal'], views: ['list'], help: 'next row', command: 'down' },
    { keys: 'Escape', modes: ['normal'], views: ['detail'], help: 'back', command: 'back' },
  ],
});
