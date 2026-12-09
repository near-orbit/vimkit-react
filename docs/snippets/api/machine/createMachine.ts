import { createMachine } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';

// <VimKeys> makes one for you; make your own to drive the state without React.
const machine = createMachine(keymap, () => ({ approve: () => undefined }));
machine.enter('decide');
machine.state().mode; // 'decide'
machine.escape();
