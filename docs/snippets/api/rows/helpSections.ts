import { helpSections } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';

// Bindings grouped by their `section`; those without one come last as 'Other'.
helpSections(keymap, { view: undefined, vim: true });
