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
import { defineKeymap, VimKeys, useVim } from '@website_psychiatrist/vimkit-react';

const keymap = defineKeymap<Host>({
  views: ['list', 'detail'],
  modes: { normal: {}, decide: { enter: 'd' } },
  bindings: [
    {
      keys: 'j',
      alt: ['ArrowDown'],
      modes: ['normal'],
      help: 'next',
      count: true,
      run: (c) => c.host.move(c.count),
    },
    { keys: 'g g', modes: ['normal'], views: ['list'], help: 'first', run: (c) => c.host.move(-1) },
    {
      keys: 'Enter',
      modes: ['normal'],
      when: 'always',
      views: ['list'],
      help: 'open',
      command: 'open',
    },
    { keys: '1', modes: ['normal'], when: 'plain', help: 'rate 1', command: 'rate' },
    {
      keys: 'm',
      modes: ['decide'],
      help: 'merge',
      confirm: { prompt: 'Merge?' },
      run: (c) => c.host.merge(),
    },
  ],
});

<VimKeys
  keymap={keymap}
  host={host}
  view="list"
  vim={settings.vim}
  commands={{ open }}
  blocked={() => dialogOpen}
>
  <App />
</VimKeys>;

// anywhere inside: const { label, rows, state } = useVim();  // 'NORMAL' or 'INSERT', which-key rows
```

The same keymap is exercised in `src/example.test.tsx`. Run `checkKeymap(keymap, { commands })` in
your own tests; it must return `[]`.

## Key notation

| Write      | Means                                                          |
| ---------- | -------------------------------------------------------------- |
| `'j'`      | the key `j`; `'G'` is Shift+G                                  |
| `'ctrl+d'` | a chord with a modifier (`ctrl`, `cmd`, `alt`, `shift`, `mod`) |
| `'g g'`    | a sequence of two chords; an array `['g','g']` also works      |
| `'Enter'`  | a named key (`Escape`, `Tab`, `Space`, `ArrowDown`)            |

`parseKeys` turns this notation into TanStack's strings.

## Rules

| Concept      | Rule                                                                                                                                                                                                                                                  |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mode         | A named scope. `normal` is the home mode. `Esc` returns to it and clears a count, a partial sequence and a confirm. A mode stays active after an action until `Esc`.                                                                                  |
| Binding      | `{ keys, modes, help, alt?, views?, when?, section?, count?, confirm?, inFields?, after?, command? \| run? }`. A binding with neither `run` nor `command` is a help-only row: listed, never registered.                                               |
| View         | `defineKeymap({ views })` lists the valid views; a binding with `views` is live only when `<VimKeys view>` is one of them.                                                                                                                            |
| Vim setting  | `when: 'vim'` (default) is live with `vim` on, `'plain'` only with it off, `'always'` in both. `vim={false}` also drops mode enter keys.                                                                                                              |
| Alternatives | `alt` adds triggers for the same binding; `ctx.key` is the key that was pressed.                                                                                                                                                                      |
| Commands     | A binding with `command` runs `commands[command]`. With no handler it registers nothing: the key stays the browser's and a sequence starting with it does not swallow its first key.                                                                  |
| `after`      | A sequence such as `'g g'` marked `after: true` may share its first key with a shorter binding (`'g'`): the first press runs the short one, the second completes the sequence.                                                                        |
| Count        | Opt in with `count: true`. A digit starts a count only when the mode has a counted binding live; `0` only continues one. A binding on a digit wins when no count has begun; a digit nobody takes is left to the browser. Capped at 999 (`COUNT_MAX`). |
| Confirm      | `confirm: { prompt }` asks first. `Enter` runs it, `Esc` cancels. While it waits every other key is consumed, except Ctrl, Meta and Alt chords.                                                                                                       |
| Typing       | A field is a text-like input, a textarea, a select or a contenteditable element. While one has focus only `inFields: true` bindings run, in any mode, the mode does not change and the label is `INSERT`. `Esc` blurs the field.                      |
| `blocked`    | While `blocked()` is true no binding runs and a count is cleared; the mode and a pending confirm stay.                                                                                                                                                |
| `yieldTo`    | Enter and Space inside an element matching the selector (`'button, a'`) are left to it.                                                                                                                                                               |
| `extra`      | Bindings the host builds each render. If one repeats a keymap key in the same view, mode and `when` state, the keymap wins and the extra one is dropped, with a development console warning.                                                          |
| Off switch   | `enabled={false}` registers nothing and clears any pending confirm.                                                                                                                                                                                   |
| Single table | One keymap feeds the bindings, `whichKeyRows`, `helpRows`, `helpSections` and the mode label.                                                                                                                                                         |
| Conflicts    | `checkKeymap(keymap, { commands? })` checks each view, mode and `when` cell for a repeated key, a sequence that starts another binding, a count that overlaps a digit binding and an unknown command.                                                 |

## `<VimKeys>` props

| Prop       | Meaning                                             |
| ---------- | --------------------------------------------------- |
| `keymap`   | The table from `defineKeymap`.                      |
| `host`     | Passed to bindings as `ctx.host`.                   |
| `enabled`  | `false` suspends everything. Default `true`.        |
| `view`     | The current view.                                   |
| `vim`      | The vim keys setting. Default `true`.               |
| `commands` | Handlers for bindings that name a `command`.        |
| `extra`    | Host-built bindings appended to the keymap.         |
| `blocked`  | `() => boolean`, read at key time.                  |
| `yieldTo`  | CSS selector of elements that keep Enter and Space. |

## Known limits

Key matching is TanStack's, including its sequence timeout (`SEQUENCE_MS`, 1000 ms). Terminals are
out of scope, and so are vim text motions.

## Versioning

TanStack Hotkeys is pre-1.0 and its API moves, so `@tanstack/react-hotkeys` is pinned to an exact
version and only one file imports it. Bump it deliberately, with the test suite as the check.

## Licence

MIT.
