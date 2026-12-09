import { checkKeymap } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';

const conflicts = checkKeymap(keymap, { commands: ['approve'] });
conflicts.length; // 0
