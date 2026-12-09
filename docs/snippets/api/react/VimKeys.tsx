import { VimKeys } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';

export const App = () => (
  <VimKeys keymap={keymap} host={{ approve: () => undefined }} view="list" vim>
    <main />
  </VimKeys>
);
