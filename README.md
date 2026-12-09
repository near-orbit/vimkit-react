# vimkit-react

Modal, vim-style keys for React apps, built on [TanStack Hotkeys](https://tanstack.com/hotkeys).
You describe modes and bindings once in a keymap; that one table feeds the key handling, the
which-key hint, the help overlay and the mode chip.

vimkit never matches keys itself. TanStack does, through one adapter file (`src/react/adapter.tsx`).

## Install

```sh
pnpm add @website_psychiatrist/vimkit-react
```

Not published yet.

## Example

```tsx
import {
  checkKeymap,
  defineKeymap,
  VimKeys,
  useVimState,
  whichKeyRows,
} from '@website_psychiatrist/vimkit-react';

const keymap = defineKeymap<Host>({
  modes: { normal: {}, edit: { enter: 'e' }, decide: { enter: 'd' } },
  bindings: [
    { keys: 'j', modes: ['normal'], help: 'next', run: (c) => c.host.move(c.count) },
    { keys: 'k', modes: ['normal'], help: 'previous', run: (c) => c.host.move(-c.count) },
    { keys: ['g', 'g'], modes: ['normal'], help: 'first', run: (c) => c.host.top() },
    {
      keys: 'm',
      modes: ['decide'],
      help: 'merge',
      confirm: { prompt: 'Merge and publish?' },
      run: (c) => c.host.merge(),
    },
  ],
});

<VimKeys keymap={keymap} host={host} enabled={settings.vim}>
  <App />
</VimKeys>;

// anywhere inside: const { mode, count, pending } = useVimState();
// rows for a hint or overlay: whichKeyRows(keymap, mode), helpRows(keymap)
```

The same keymap is exercised in `src/example.test.tsx`. Run `checkKeymap(keymap)` in your own
tests; it must return `[]`.

## Rules

| Concept      | Rule                                                                                                                                                                                                                                                                                                                         |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mode         | A named scope. `normal` is the home mode. With no field focused, `Esc` returns to normal from any mode and clears a count, a partial sequence and a confirm. With a field focused, `Esc` only blurs it and returns to the mode it came from; a second `Esc` goes to normal. A mode stays active after an action until `Esc`. |
| Binding      | `{ keys, modes, help, section?, run, confirm? }`. `keys` is one chord or a sequence such as `['g','g']`.                                                                                                                                                                                                                     |
| Count        | In normal mode, digits `1` to `9` start a count and `0` continues one (`10j`); a lone `0` is not a count. The count is passed as `ctx.count` (default 1) and is capped at 999 (`COUNT_MAX`). A binding with `count: false` ignores and clears it. Digits mean nothing in other modes.                                        |
| Confirm      | A binding with `confirm: { prompt }` asks first. `Enter` runs it, `Esc` cancels. While it waits every other key is consumed, except Ctrl, Meta and Alt chords, which pass through.                                                                                                                                           |
| Typing guard | Typing in an input, textarea or contenteditable is insert. Only `Esc` leaves it.                                                                                                                                                                                                                                             |
| Off switch   | `enabled={false}` registers nothing and clears any pending confirm.                                                                                                                                                                                                                                                          |
| Single table | One keymap feeds the bindings, `whichKeyRows(keymap, mode)`, `helpRows(keymap)` and the mode chip.                                                                                                                                                                                                                           |
| Sequences    | A sequence is only valid if no binding in the same mode uses a prefix of it; `checkKeymap` reports it. A partial sequence is dropped after `SEQUENCE_MS` (1000 ms) or when the next key does not continue it.                                                                                                                |
| Conflicts    | `checkKeymap(keymap)` returns a key that means two things in one mode.                                                                                                                                                                                                                                                       |

## Key notation

Keys are TanStack hotkey strings: `'J'` fires when `j` is typed, `'Shift+G'` on shift-g, `'Escape'`,
`'?'`. A sequence is an array of them. Case of a single letter is not significant.

## Versioning

TanStack Hotkeys is pre-1.0 and its API moves, so `@tanstack/react-hotkeys` is pinned to an exact
version and only one file imports it. Bump it deliberately, with the test suite as the check.

## Licence

MIT.
