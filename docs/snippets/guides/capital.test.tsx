import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { defineKeymap, VimKeys } from '@website_psychiatrist/vimkit-react';

it('treats a capital typed with user-event as the capital', async () => {
  const toEnd = vi.fn();
  const keymap = defineKeymap({
    modes: { normal: {} },
    bindings: [{ keys: 'G', modes: ['normal'], help: 'end', run: toEnd }],
  });
  render(<VimKeys keymap={keymap} host={{}} />);
  // No Shift flag and no jsdom shim: plain jsdom is enough.
  await userEvent.keyboard('G');
  expect(toEnd).toHaveBeenCalledTimes(1);
});
