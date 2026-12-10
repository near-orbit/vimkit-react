import { modeLabel } from '@vimkit/react';
import { keymap } from '../../concepts/modes';

modeLabel(keymap, 'decide'); // 'DECIDE'
modeLabel(keymap, 'normal', true); // 'INSERT': a text field has focus
