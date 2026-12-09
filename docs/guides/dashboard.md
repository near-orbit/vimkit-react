# The example dashboard

`examples/vimkit-dashboard` is a copy of the open source [shadcn-admin](https://github.com/satnaing/shadcn-admin) dashboard with vimkit-react added. It is the size of a real app: five main screens, nested settings, tables, dialogs, drawers and a command menu.

The first commit of the folder is the untouched upstream copy. Every later commit is the integration. This is what a team changes to adopt the library:

```sh
git diff ed0a706..HEAD -- examples/vimkit-dashboard
```

Run it with `just preview` from the repo root. The data is fake and lives in the frontend, so there is no backend and no sign-in.

## The commits

Each subject below is a real commit.

### example: link vimkit-react and add a preview recipe

The example depends on the library through `"@website_psychiatrist/vimkit-react": "link:../.."`. Vite needs `resolve.dedupe: ['react', 'react-dom']`, or React loads twice. `devenv.nix` runs the dev server; `just preview` starts it and opens it.

### example: one keymap for the dashboard

`src/keys/keymap.ts` is the one table. `commands.ts` says what each command does, and `host.ts` says what the keys may ask of the app. A test runs `checkKeymap` against the command list.

### example: provider, status line, which-key dock and help

`KeysProvider.tsx` mounts `<VimKeys>` once, in the authenticated layout.

<!-- snippet: guides/dashboard-mount.tsx -->

```tsx
import { VimKeys } from '@website_psychiatrist/vimkit-react';
import type { ReactNode } from 'react';
import { keymap } from '../concepts/modes';

const dialogOpen = () => document.querySelector('[role="dialog"], [role="menu"]') !== null;

/** Mount once, inside the router, around the whole layout. */
export const Keys = ({ children }: { children: ReactNode }) => (
  <VimKeys
    keymap={keymap}
    host={{ approve: () => undefined }}
    blocked={dialogOpen}
    yieldTo="button, a, [role=menuitem]"
  >
    {children}
  </VimKeys>
);
```

`StatusLine.tsx` shows the mode chip, a pending count and the confirm prompt. `Dock.tsx` is the which-key panel, `HelpOverlay.tsx` the help sheet. `useVimSetting.ts` keeps the vim switch in `localStorage`, and the theme drawer gets the switch.

### example: tasks and users tables on the keys

`useTableKeys.ts` registers what the table on the page can do (move, select, open, approve, delete). `cursor.ts` is the row cursor as pure functions. The two table files get a cursor attribute and the hook; their markup is otherwise upstream's.

### example: go-to sequences, search and guards

`g t` goes to tasks. `/` opens the command menu. Dialogs, drawers and menus are found by role and block the keys, so `j` typed into the command menu is a letter.

### example: preview recipe and walkthrough in the README

`VIMKIT.md` in the example lists the keys to press, in order. The upstream README keeps its text and gains one pointer line.

### example: list the integration commits in NOTICE.md

The upstream notice records the commits above.
