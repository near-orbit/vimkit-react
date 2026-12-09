import { VimKeys } from '@website_psychiatrist/vimkit-react';
import { keymap } from './modes';

const dialogOpen = () => document.querySelector('[role="dialog"]') !== null;

export const App = () => (
  <VimKeys
    keymap={keymap}
    host={{ approve: () => undefined }}
    // No binding runs while a dialog is open; the mode and a pending confirm stay.
    blocked={dialogOpen}
    // Enter and Space inside these elements belong to the element.
    yieldTo="button, a"
  />
);
