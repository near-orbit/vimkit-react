import { cellEntries } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';

// Every key live in one view, mode and vim state, alternates and mode enter keys included.
cellEntries(keymap, null, 'normal', true).map((entry) => entry.steps.join(' ')); // ['d']
