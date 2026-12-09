import { whichKeyRows } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../concepts/modes';

// Labels are lowercased by default; `format` labels each trigger yourself.
const rows = whichKeyRows(keymap, 'decide', {
  format: (written) => written.replace('ctrl+', 'Ctrl-'),
});
rows[0]?.triggers; // the triggers exactly as written
