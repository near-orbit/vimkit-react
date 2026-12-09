# vimkit-react

Modal, vim-style keys for React apps, built on [TanStack Hotkeys](https://tanstack.com/hotkeys).
You describe modes and bindings once in a keymap; that one table feeds the key handling, the
which-key hint, the help overlay and the mode chip.

vimkit never matches keys itself. TanStack does, through one adapter file (`src/react/adapter.tsx`); the only extra is a check of the typed case of a letter (`src/react/letters.ts`).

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

The same keymap is exercised in `src/example.test.tsx`; `conformance/` holds the table of cases every
vimkit implementation shares, run by `src/conformance.test.tsx`. Run
`checkKeymap(keymap, { commands: ['open', 'rate'] })` in your own tests (`commands` is the list of
names the host handles); it must return `[]`.

No provider needed? `useVimKeys(options)` takes the same options as `<VimKeys>` (without `children`),
registers the keys and returns `{ machine, state, keymap, view, vim, label, rows }`. `<VimKeys>` is
that hook plus a provider for `useVim()`. While `enabled` is false nothing is registered.

## Key notation

| Write      | Means                                                                                                                                                |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `'j'`      | the key `j`; `'G'` is the key `G`, with Shift or Caps Lock                                                                                           |
| `'ctrl+d'` | a chord with a modifier (`ctrl`, `cmd`, `alt`, `shift`, `mod`)                                                                                       |
| `'g g'`    | a sequence of two chords; an array `['g','g']` also works                                                                                            |
| `'Enter'`  | a named key, as written or lowercase: `Escape`, `Tab`, `Space`, `ArrowDown`, `arrowleft`, `home`, `end`, `pageup`, `pagedown`, `backspace`, `delete` |

`parseKeys` turns this notation into TanStack's strings.

## Rules

| Concept      | Rule                                                                                                                                                                                                                                                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Mode         | A named scope. `normal` is the home mode. `Esc` returns to it and clears a count, a partial sequence and a confirm. A mode stays active after an action until `Esc`.                                                                                                                                                                 |
| Binding      | `{ keys, modes, help, alt?, views?, when?, section?, count?, confirm?, inFields?, after?, command? \| run? }`. A binding with neither `run` nor `command` is a help-only row: listed, never registered.                                                                                                                              |
| View         | `defineKeymap({ views })` lists the valid views; a binding with `views` is live only when `<VimKeys view>` is one of them.                                                                                                                                                                                                           |
| Vim setting  | `when: 'vim'` (default) is live with `vim` on, `'plain'` only with it off, `'always'` in both. `vim={false}` also drops mode enter keys.                                                                                                                                                                                             |
| Alternatives | `alt` adds triggers for the same binding; `ctx.key` is the key that was pressed.                                                                                                                                                                                                                                                     |
| Commands     | A binding with `command` runs `commands[command]`. With no handler it registers nothing: the key stays the browser's and a sequence starting with it does not swallow its first key.                                                                                                                                                 |
| `after`      | A sequence such as `'g g'` marked `after: true` may share its first key with a shorter binding (`'g'`): the first press runs the short one, the second completes the sequence.                                                                                                                                                       |
| Count        | Opt in with `count: true`. A digit starts a count only when the mode has a counted binding live; `0` only continues one. A binding on a digit wins when no count has begun; a digit nobody takes is left to the browser. Capped at 999 (`COUNT_MAX`).                                                                                |
| Confirm      | `confirm: { prompt }` asks first. `Enter` runs it, `Esc` cancels. While it waits every other key is consumed, except Ctrl, Meta and Alt chords.                                                                                                                                                                                      |
| Typing       | A field is a text-like input, a textarea, a select or a contenteditable element. While one has focus only `inFields: true` bindings run, in any mode, the mode does not change and the label is `INSERT`. `Esc` blurs the field. Each key asks `document.activeElement`, so a field removed from the page cannot leave typing stuck. |
| Letters      | A single letter matches by `event.key`: `G` fires on `G` however Shift or Caps Lock got there, and never on `g`; `g` never fires on `G`. This holds inside sequences (`g G`). A sequence with k uppercase letters registers 2^k variants.                                                                                            |
| `late`       | `late: true` runs after other handlers have had the key and not at all when one called `preventDefault` (a picker that takes Enter). It combines with every other field.                                                                                                                                                             |
| Handler      | A handler may return `false`: not handled, the key stays the browser's. Any other result prevents the default. `ctx.counted` tells `1G` (`count: 1, counted: true`) from `G` (`count: 1, counted: false`).                                                                                                                           |
| `blocked`    | While `blocked()` is true no binding runs; a count and a half-typed sequence are forgotten; the mode and a pending confirm stay.                                                                                                                                                                                                     |
| Interruption | A click (`pointerdown`), a key typed while `blocked()` and `enabled` turning false all forget a count and a half-typed sequence.                                                                                                                                                                                                     |
| `yieldTo`    | Enter and Space inside an element matching the selector (`'button, a'`) are left to it.                                                                                                                                                                                                                                              |
| `extra`      | Bindings the host builds each render. Every extra binding registers. Where the keymap has a live binding on the same key in the current view, mode and `when` state, the keymap's wins and the extra one does nothing; in every other cell it works.                                                                                 |
| Off switch   | `enabled={false}` registers nothing and clears any pending confirm.                                                                                                                                                                                                                                                                  |
| Single table | One keymap feeds the bindings, `whichKeyRows`, `helpRows`, `helpSections` and the mode label.                                                                                                                                                                                                                                        |
| Conflicts    | `checkKeymap(keymap, { commands? })` checks each view, mode and `when` cell for a repeated key, a sequence that starts another binding, and an unknown command. A binding on a digit is not a conflict with counts: it wins until a count has begun.                                                                                 |

## `<VimKeys>` props

| Prop           | Meaning                                                            |
| -------------- | ------------------------------------------------------------------ |
| `keymap`       | The table from `defineKeymap`.                                     |
| `host`         | Passed to bindings as `ctx.host`.                                  |
| `enabled`      | `false` suspends everything. Default `true`.                       |
| `view`         | The current view.                                                  |
| `vim`          | The vim keys setting. Default `true`.                              |
| `commands`     | Handlers for bindings that name a `command`.                       |
| `extra`        | Host-built bindings appended to the keymap.                        |
| `blocked`      | `() => boolean`, read at key time.                                 |
| `yieldTo`      | CSS selector of elements that keep Enter and Space.                |
| `mode`         | Set it and the host owns the mode (see below).                     |
| `onModeChange` | `(mode) => void`, asked when a mode key or `Esc` changes the mode. |

## Notes from adopters

- Row labels are lowercased by default (`'ctrl+d'` reads `ctrl+d`). Pass `format` in the row options to
  label each trigger yourself; `Row.triggers` keeps them exactly as written. `esc: false` drops the
  appended `Esc` row, and every row carries `when` and its `binding`.
- An `inFields` binding is live only while a field has focus, in any mode, so it needs no `modes`
  (`modes: []` is fine) and `checkKeymap` compares it only with other `inFields` bindings. It appears
  only in rows made with `typing: true` (`useVim().rows` does this while a field has focus). Other rows
  leave it out.
- `Escape` is always registered, whatever the keymap lists, and it always prevents the default: it
  blurs a focused field, else cancels a confirm, clears a count or returns to the home mode. Plan on
  the browser never seeing an `Escape` that vimkit is listening for.
- Rows come from the one keymap: `useVim().rows` follows the mode and the typing state, and
  `whichKeyRows(keymap, mode, { typing: true })` lists the `inFields` bindings of any mode. Each
  `Row` keeps the triggers as written.
- The `format` row option takes `(written) => string` and labels each trigger, for example
  `'ctrl+d'` as `'Ctrl-d'`; without it labels are the lowercased keys, and `escape` reads `Esc`.
- Test environments: plain jsdom works. jsdom has no `isContentEditable`, so vimkit reads the
  `contenteditable` attribute (anything but `"false"`) instead; no shim is needed. Letters typed with
  user-event (`keyboard('G')`) arrive without the Shift flag, and vimkit accepts that.
- Several mounted `<VimKeys>` or `useVimKeys` calls in different views are fine: each registers only
  the keys live in its own view.
- A linked checkout (`pnpm link`, a workspace path) needs `resolve.dedupe: ['react', 'react-dom']`
  in `vite.config.ts`, and under vitest `test.server.deps.inline: ['@website_psychiatrist/vimkit-react']`,
  or React loads twice ("Cannot read properties of null (reading 'useContext')"). A registry install
  does not.
- When the page owns the mode, pass `mode` and `onModeChange`. A mode key or `Esc` calls
  `onModeChange(next)` and changes nothing itself; `state.mode` is the prop once you update it. Confirms,
  counts and `late` work as before.

  ```tsx
  const [mode, setMode] = useState('normal');
  <VimKeys keymap={keymap} host={host} mode={mode} onModeChange={setMode} />;
  ```

- `yieldTo` matches the target or any ancestor of it (`closest()`), so Enter inside a descendant of a
  matching button also yields.

## Known limits

Key matching is TanStack's, including its sequence timeout (`SEQUENCE_MS`, 1000 ms). Terminals are
out of scope, and so are vim text motions.

## Versioning

TanStack Hotkeys is pre-1.0 and its API moves, so `@tanstack/react-hotkeys` is pinned to an exact
version and only one file imports it. Bump it deliberately, with the test suite as the check.

## Licence

MIT.
