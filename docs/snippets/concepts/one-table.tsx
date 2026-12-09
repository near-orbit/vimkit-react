import { helpSections, modeLabel, whichKeyRows } from '@website_psychiatrist/vimkit-react';
import { keymap } from './modes';

// The same table the keys run from feeds every display of them.
export const hints = whichKeyRows(keymap, 'decide');
export const help = helpSections(keymap, { vim: true });
export const chip = modeLabel(keymap, 'decide');
