# Notes from adoption

These surprises came from putting the library in a file-catalog app with eight views.

## Labels are lowercased

Row labels are lowercased by default, so `'ctrl+d'` reads `ctrl+d`. Pass `format` in the row options to label each trigger yourself. `Row.triggers` keeps them exactly as written. `esc: false` drops the appended `Esc` row, and every row carries `when` and its `binding`.

<!-- snippet: notes/format.ts -->

```ts
import { whichKeyRows } from '@vimkit/react';
import { keymap } from '../concepts/modes';

// Labels are lowercased by default; `format` labels each trigger yourself.
const rows = whichKeyRows(keymap, 'decide', {
  format: (written) => written.replace('ctrl+', 'Ctrl-'),
});
rows[0]?.triggers; // the triggers exactly as written
```

## Rows for typing

An `inFields` binding is live only while a field has focus, in any mode, so it needs no `modes` (`modes: []` is fine). `checkKeymap` compares it only with other `inFields` bindings. It appears only in rows made with `typing: true`, which `useVim().rows` does while a field has focus. Other rows leave it out.

<!-- snippet: notes/typing-rows.ts -->

```ts
import { whichKeyRows } from '@vimkit/react';
import { keymap } from '../concepts/typing';

// Bindings with `inFields` appear only in rows made with `typing: true`.
whichKeyRows(keymap, 'normal', { typing: true });
whichKeyRows(keymap, 'normal'); // leaves them out
```

## Rows come from the one table

`useVim().rows` follows the mode and the typing state. `whichKeyRows(keymap, mode, { typing: true })` lists the `inFields` bindings of any mode. Each `Row` keeps the triggers as written, and without `format` the labels are the lowercased keys, with `escape` reading `Esc`.

## Escape is always taken

`Escape` is registered whatever the keymap lists, and it always prevents the default. It blurs a focused field, else cancels a confirm, clears a count or returns to the home mode. Plan on the browser never seeing an `Escape` that vimkit is listening for.

## Test environments

Plain jsdom works with no shim. jsdom has no `isContentEditable`, so vimkit reads the `contenteditable` attribute (anything but `"false"`). Letters typed with user-event (`keyboard('G')`) arrive without the Shift flag, and vimkit accepts that. See [Testing](guides/testing.md).

## The host owns the mode

When the page owns the mode, pass `mode` and `onModeChange`.

<!-- snippet: notes/controlled-mode.tsx -->

```tsx
import { useState } from 'react';
import { VimKeys } from '@vimkit/react';
import { keymap } from '../concepts/modes';

export function Page() {
  const [mode, setMode] = useState('normal');
  // A mode key or Esc only calls onModeChange; the mode changes when you update it.
  return (
    <VimKeys
      keymap={keymap}
      host={{ approve: () => undefined }}
      mode={mode}
      onModeChange={setMode}
    />
  );
}
```

## Several providers

Several mounted `<VimKeys>` or `useVimKeys` calls in different views are fine. Each registers only the keys live in its own view.

## yieldTo reaches ancestors

`yieldTo` matches the target or any ancestor of it, so Enter inside a descendant of a matching button also yields.

## Linked checkouts

A linked checkout needs `resolve.dedupe`, and under vitest `test.server.deps.inline: ['@vimkit/react']`. A registry install does not.

<!-- no-snippet: a Vite config, not part of the library's own types -->

```ts
export default { resolve: { dedupe: ['react', 'react-dom'] } };
```

## Duplicate registration warnings

TanStack warns about a duplicate registration only when the same key is registered twice. A repeated key in one cell is a conflict; `checkKeymap` reports it.

## A key an earlier handler already took

A binding runs even when an earlier handler has called `preventDefault`. If a handler of yours sends a key on to another widget, for example an arrow key into a tree, the same binding sees it again and can loop. Give such bindings `late: true`: a late binding skips a key that is already prevented.

