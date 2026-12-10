import { defineKeymap, extendKeymap } from '@vimkit/react';

const base = defineKeymap({ modes: { normal: {} }, bindings: [] });
export const { keymap } = extendKeymap(base, [
  { keys: 'r', modes: ['normal'], help: 'reload', command: 'reload' },
]);
