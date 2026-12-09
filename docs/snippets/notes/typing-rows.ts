import { whichKeyRows } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../concepts/typing';

// Bindings with `inFields` appear only in rows made with `typing: true`.
whichKeyRows(keymap, 'normal', { typing: true });
whichKeyRows(keymap, 'normal'); // leaves them out
