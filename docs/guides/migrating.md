# Migrating from a hand-rolled keymap

This is for an app that already listens for keys itself. The steps are the same whatever the app does.

## What you start with

<!-- snippet: guides/hand-rolled.tsx -->

```tsx
import { useEffect } from 'react';

// Before: a keydown listener, a mode in state and a separate help table that can drift.
export function useKeys(onNext: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'j') onNext();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onNext]);
}
```

## Steps

1. Collect every key the app handles. Write each as a binding: `keys`, the `modes` it lives in, a `help` line and a `run` or a `command`.
2. Name the screens. Bindings that belong to one screen get `views`.
3. Move the mode out of component state. Modes are in the keymap, and `Esc` returns home.
4. Replace the listener with `<VimKeys>`, mounted once near the top of the app.
5. Delete the hand-written hint table. Read `useVim().rows` instead.

<!-- snippet: guides/migrated.tsx -->

```tsx
import { defineKeymap, VimKeys } from '@website_psychiatrist/vimkit-react';

interface Host {
  next(): void;
}

// After: one table. The which-key hint and the help read the same rows.
const keymap = defineKeymap<Host>({
  modes: { normal: {} },
  bindings: [{ keys: 'j', modes: ['normal'], help: 'next', run: (ctx) => ctx.host.next() }],
});

export const Page = ({ host }: { host: Host }) => <VimKeys keymap={keymap} host={host} />;
```

## Checklist of what usually gets missed

- Keys typed in a field. Without `inFields`, no binding runs while a field has focus; that is usually what you want.
- Dialogs. Pass `blocked` so a key does not act on the page behind a dialog.
- Buttons. Pass `yieldTo` so Enter on a focused button activates it.
- Arrow keys for people who turn vim keys off. Give them a binding with `when: 'plain'`.
- A key with a count, such as `5G`. Opt in with `count: true`.
- Dangerous actions. Add `confirm`.
- Two bindings on one key. `checkKeymap` finds them.

Run [`checkKeymap`](testing.md) after each step.
