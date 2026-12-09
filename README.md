# vimkit-react

Modal, vim-style keys for React apps, built on [TanStack Hotkeys](https://tanstack.com/hotkeys). You describe modes and bindings once in a keymap, and that one table feeds the key handling, the which-key hint, the help overlay and the mode chip.

<!-- snippet: readme/pitch.tsx -->

```tsx
import { defineKeymap, useVim, VimKeys } from '@website_psychiatrist/vimkit-react';

interface Host {
  move(by: number): void;
  merge(): void;
}

const keymap = defineKeymap<Host>({
  views: ['list'],
  modes: { normal: {}, decide: { enter: 'd' } },
  bindings: [
    {
      keys: 'j',
      alt: ['ArrowDown'],
      modes: ['normal'],
      count: true,
      help: 'next',
      run: (c) => c.host.move(c.count),
    },
    {
      keys: 'm',
      modes: ['decide'],
      help: 'merge',
      confirm: { prompt: 'Merge?' },
      run: (c) => c.host.merge(),
    },
  ],
});

const Chip = () => <b>{useVim().label}</b>;

export const App = ({ host }: { host: Host }) => (
  <VimKeys keymap={keymap} host={host} view="list">
    <Chip />
  </VimKeys>
);
```

Not published yet. Install with `pnpm add @website_psychiatrist/vimkit-react` once it is.

## Docs

| Page                                               | For                                                |
| -------------------------------------------------- | -------------------------------------------------- |
| [Getting started](docs/getting-started.md)         | a first keymap and a keypress                      |
| [Concepts](docs/concepts.md)                       | modes, views, counts, confirm, typing and the rest |
| [The example dashboard](docs/guides/dashboard.md)  | a real app, commit by commit                       |
| [Migrating](docs/guides/migrating.md)              | from a hand-rolled keymap                          |
| [Testing](docs/guides/testing.md)                  | `checkKeymap` and a handler test                   |
| [API](docs/api.md)                                 | every export                                       |
| [Notes from adoption](docs/notes-from-adoption.md) | the surprises                                      |

## Try the example

`just preview` builds the library, starts the example dashboard and opens it. See `examples/vimkit-dashboard/VIMKIT.md`.

## Limits

Key matching is TanStack's, including its sequence timeout. Terminals are out of scope, and so are vim text motions. TanStack Hotkeys is pre-1.0, so it is pinned to an exact version and only one file imports it.

## Licence

MIT.
