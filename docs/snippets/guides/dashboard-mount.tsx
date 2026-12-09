import { VimKeys } from '@website_psychiatrist/vimkit-react';
import type { ReactNode } from 'react';
import { keymap } from '../concepts/modes';

const dialogOpen = () => document.querySelector('[role="dialog"], [role="menu"]') !== null;

/** Mount once, inside the router, around the whole layout. */
export const Keys = ({ children }: { children: ReactNode }) => (
  <VimKeys
    keymap={keymap}
    host={{ approve: () => undefined }}
    blocked={dialogOpen}
    yieldTo="button, a, [role=menuitem]"
  >
    {children}
  </VimKeys>
);
