import { cellEntries } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';
import { keymap as typingKeymap } from '../../concepts/typing';

// Every key live in one view, mode and vim state, alternates and mode enter keys included.
cellEntries(keymap, null, 'normal', true).map((entry) => entry.steps.join(' ')); // ['d']

// The last argument asks for the typing cell: only the `inFields` bindings, and the mode is ignored.
cellEntries(typingKeymap, null, '', true, true).map((entry) => entry.steps.join(' ')); // ['ctrl+enter']
