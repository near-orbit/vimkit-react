# Getting started

This page takes you from an empty app to a key that does something. It needs React 18 or later.

## Install

```sh
pnpm add @website_psychiatrist/vimkit-react
```

vimkit-react is not published yet. Until it is, link a checkout.

## Write a keymap

A keymap is one table. It lists the modes your app has and the bindings that live in them.

<!-- snippet: getting-started/keymap.tsx -->

```tsx
import { defineKeymap, VimKeys } from '@website_psychiatrist/vimkit-react';

interface Host {
  hello(): void;
}

const keymap = defineKeymap<Host>({
  modes: { normal: {} },
  bindings: [{ keys: 'j', modes: ['normal'], help: 'say hello', run: (ctx) => ctx.host.hello() }],
});

const host: Host = { hello: () => alert('hello') };

export function App() {
  return (
    <VimKeys keymap={keymap} host={host}>
      <p>Press j.</p>
    </VimKeys>
  );
}
```

The binding says: in `normal` mode, the key `j` runs this handler, and the help row for it reads "say hello". `<VimKeys>` registers the table and passes `host` to every handler as `ctx.host`.

Run the app and press `j`. The alert is the whole proof; there is nothing else to wire.

## Show the keys

The table also knows what to tell the user. `useVim()` returns the mode label and the which-key rows for the current mode, so a hint panel is a few lines.

<!-- snippet: getting-started/panel.tsx -->

```tsx
import { useVim } from '@website_psychiatrist/vimkit-react';

/** Put it anywhere inside <VimKeys>. */
export function Panel() {
  const { label, rows } = useVim();
  return (
    <aside>
      <strong>{label}</strong>
      <ul>
        {rows.map((row) => (
          <li key={row.keys}>
            {row.keys}: {row.help}
          </li>
        ))}
      </ul>
    </aside>
  );
}
```

Next: [Concepts](concepts.md) explains each field of a binding.
