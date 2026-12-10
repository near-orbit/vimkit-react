import { whichKeyRows } from '@vimkit/react';
import { keymap } from '../../concepts/modes';

const rows = whichKeyRows(keymap, 'decide', { view: undefined, vim: true });
rows.map((row) => [row.keys, row.help]); // [['a', 'approve'], ['esc', 'normal']]
