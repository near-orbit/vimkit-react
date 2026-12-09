# Testing a keymap

Two tests cover most of it: one on the table, one on a handler.

## The table

`checkKeymap` checks each view, mode and `when` cell for a repeated key, a sequence that starts another binding, and a command nobody handles. Pass the names your app handles as `commands`. It must return `[]`.

<!-- snippet: guides/check.test.ts -->

```ts
import { expect, it } from 'vitest';
import { checkKeymap } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../concepts/modes';

it('has no conflicts and names only commands the app handles', () => {
  expect(checkKeymap(keymap, { commands: [] })).toEqual([]);
});
```

## A handler

Render `<VimKeys>`, press the keys and assert on the host. Counts and sequences are typed the way a person types them.

<!-- snippet: guides/handler.test.tsx -->

```tsx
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
```

The library's own tests do the same, in `src/example.test.tsx`.
