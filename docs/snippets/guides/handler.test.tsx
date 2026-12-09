import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { VimKeys } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../concepts/modes';

it('runs the handler from the keyboard', async () => {
  const host = { approve: vi.fn() };
  render(<VimKeys keymap={keymap} host={host} />);
  await userEvent.keyboard('da');
  expect(host.approve).toHaveBeenCalledTimes(1);
});
