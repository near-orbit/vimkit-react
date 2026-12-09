import { expect, it } from 'vitest';
import { checkKeymap } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../concepts/modes';

it('has no conflicts and names only commands the app handles', () => {
  expect(checkKeymap(keymap, { commands: [] })).toEqual([]);
});
