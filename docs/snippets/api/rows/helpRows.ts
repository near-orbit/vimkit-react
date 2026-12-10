import { helpRows } from '@vimkit/react';
import { keymap } from '../../concepts/modes';

helpRows(keymap).map((section) => section.title); // ['NORMAL', 'DECIDE']
