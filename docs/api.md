# API

Every runtime export of the package, grouped by what it does. Types are listed at the end.

## Keymap

### defineKeymap

`defineKeymap<H>({ home?, views?, modes, bindings }): Keymap<H>`

Validates and returns the table. `home` defaults to `'normal'` and must be one of `modes`. It throws `KeymapError` for an unknown mode or view, an unknown `when`, a binding with both `run` and `command`, `after` on a single chord, or a key that does not parse.

<!-- snippet: api/keymap/defineKeymap.ts -->

```ts
import { defineKeymap } from '@website_psychiatrist/vimkit-react';

export const keymap = defineKeymap({
  home: 'normal', // optional; 'normal' is the default
  views: ['list'],
  modes: { normal: {}, decide: { enter: 'd', label: 'decide' } },
  bindings: [{ keys: 'j', modes: ['normal'], help: 'next', command: 'down' }],
});
```

### KeymapError

The error class `defineKeymap`, `validateBinding` and `extendKeymap` throw. The message names the binding.

<!-- snippet: api/keymap/KeymapError.ts -->

```ts
import { defineKeymap, KeymapError } from '@website_psychiatrist/vimkit-react';

try {
  defineKeymap({ modes: { normal: {} }, bindings: [{ keys: 'j', modes: ['gone'], help: 'x' }] });
} catch (error) {
  if (error instanceof KeymapError) console.log(error.message); // names the unknown mode
}
```

### validateBinding

`validateBinding(def: { views, modes }, binding): void`

Throws `KeymapError` unless the binding names only known modes and views and has valid keys. `defineKeymap` and `extendKeymap` call it; call it yourself when you build bindings by hand.

<!-- snippet: api/keymap/validateBinding.ts -->

```ts
import { validateBinding } from '@website_psychiatrist/vimkit-react';

const def = { views: ['list'], modes: { normal: {} } };
validateBinding(def, { keys: 'j', modes: ['normal'], help: 'next' }); // returns nothing
```

### steps and triggers

`steps(keys): string[]` returns the chords of a key notation, lowercased. `triggers(binding): string[][]` returns the steps of `keys` and of each `alt`.

<!-- snippet: api/keymap/steps.ts -->

```ts
import { steps, triggers } from '@website_psychiatrist/vimkit-react';

steps('g G'); // ['g', 'shift+g'], lowercased, one entry per chord
triggers({ keys: 'j', alt: ['ArrowDown'], modes: ['normal'], help: 'next' }); // [['j'], ['arrowdown']]
```

### extendKeymap

`extendKeymap(keymap, extra): { keymap }`

Appends host bindings. Every extra binding registers. Where the keymap has a live binding on the same key in the current view, mode and `when` state, the keymap's wins and the extra one does nothing.

<!-- snippet: api/keymap/extendKeymap.ts -->

```ts
import { defineKeymap, extendKeymap } from '@website_psychiatrist/vimkit-react';

const base = defineKeymap({ modes: { normal: {} }, bindings: [] });
export const { keymap } = extendKeymap(base, [
  { keys: 'r', modes: ['normal'], help: 'reload', command: 'reload' },
]);
```

### parseKeys

`parseKeys(keys): string[]` turns vimkit notation into TanStack's strings, one per chord. It throws on a key it cannot read.

<!-- snippet: api/keymap/parseKeys.ts -->

```ts
import { parseKeys } from '@website_psychiatrist/vimkit-react';

parseKeys('ctrl+d'); // one chord, in TanStack's notation
parseKeys('g g'); // two chords
```

## Rows

### whichKeyRows

`whichKeyRows(keymap, mode, options?): Row[]`

The rows to show for one mode. `typing: true` lists the `inFields` bindings of any mode and no others; without it they are left out. Options: `view`, `vim` (default true), `typing`, `esc` (default true: a mode other than home ends with an `Esc` row) and `format`. Home mode ends with the enter keys of the other modes.

<!-- snippet: api/rows/whichKeyRows.ts -->

```ts
import { whichKeyRows } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';

const rows = whichKeyRows(keymap, 'decide', { view: undefined, vim: true });
rows.map((row) => [row.keys, row.help]); // [['a', 'approve'], ['esc', 'normal']]
```

### helpRows

`helpRows(keymap, options?): Section[]` is `whichKeyRows` for every mode, one section per mode.

<!-- snippet: api/rows/helpRows.ts -->

```ts
import { helpRows } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';

helpRows(keymap).map((section) => section.title); // ['NORMAL', 'DECIDE']
```

### helpSections

`helpSections(keymap, options?): Section[]` groups the live bindings of every mode by `section`. Bindings without one come last, as `Other`.

<!-- snippet: api/rows/helpSections.ts -->

```ts
import { helpSections } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';

// Bindings grouped by their `section`; those without one come last as 'Other'.
helpSections(keymap, { view: undefined, vim: true });
```

### modeLabel

`modeLabel(keymap, mode, typing?): string` is the mode's `label` or name in capitals, or `INSERT` while a field has focus.

<!-- snippet: api/rows/modeLabel.ts -->

```ts
import { modeLabel } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';

modeLabel(keymap, 'decide'); // 'DECIDE'
modeLabel(keymap, 'normal', true); // 'INSERT': a text field has focus
```

### keyLabel and bindingLabel

`keyLabel(keys)` labels one trigger: lowercase, with `Escape` as `Esc`. `bindingLabel(binding)` joins the labels of `keys` and `alt` with `/`.

<!-- snippet: api/rows/keyLabel.ts -->

```ts
import { bindingLabel, keyLabel } from '@website_psychiatrist/vimkit-react';

keyLabel('Escape'); // 'Esc'
bindingLabel({ keys: 'j', alt: ['ArrowDown'], modes: ['normal'], help: 'next' }); // 'j / arrowdown'
```

## Checks

### checkKeymap

`checkKeymap(keymap, { commands? }): Conflict[]`

Checks each view, mode and `when` cell, plus one typing cell, for a repeated key (`same`), a sequence that starts another binding (`prefix`) and, when `commands` is given, a command nobody handles (`command`). The typing cell holds only the `inFields` bindings and has mode `''`. Every `Conflict` carries `view`, `mode`, `vim` and a required `typing` flag. A binding on a digit is not a conflict with counts. Run it in a test; it must return `[]`.

<!-- snippet: api/check/checkKeymap.ts -->

```ts
import { checkKeymap } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';

const conflicts = checkKeymap(keymap, { commands: ['approve'] });
conflicts.length; // 0
```

### cellEntries

`cellEntries(keymap, view, mode, vim, typing?): Entry[]` lists every key live in one cell. With `typing` true it lists the `inFields` bindings and ignores the mode; otherwise it leaves them out. `checkKeymap` is built on it.

<!-- snippet: api/check/cellEntries.ts -->

```ts
import { cellEntries } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';
import { keymap as typingKeymap } from '../../concepts/typing';

// Every key live in one view, mode and vim state, alternates and mode enter keys included.
cellEntries(keymap, null, 'normal', true).map((entry) => entry.steps.join(' ')); // ['d']

// The last argument asks for the typing cell: only the `inFields` bindings, and the mode is ignored.
cellEntries(typingKeymap, null, '', true, true).map((entry) => entry.steps.join(' ')); // ['ctrl+enter']
```

A conflict names its cell:

<!-- snippet: api/check/conflicts.ts -->

```ts
import { checkKeymap } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/typing';

// Each conflict names its cell: view, mode, vim and typing. The typing cell has mode ''.
checkKeymap(keymap).filter((conflict) => conflict.typing); // []
```

### isLive and liveWhen

`liveWhen(when, vim)` says whether a `when` value is live with the vim setting on or off. `isLive(binding, { view, vim })` adds the view check. The mode is the caller's to check.

<!-- snippet: api/check/isLive.ts -->

```ts
import { isLive, liveWhen } from '@website_psychiatrist/vimkit-react';

liveWhen('plain', false); // true
isLive({ keys: 'j', modes: ['normal'], views: ['list'], help: 'next' }, { view: 'detail' }); // false
```

## State

### createMachine

`createMachine(keymap, host): Machine`

The state machine behind `<VimKeys>`: mode, count, pending confirm and typing. `state()`, `subscribe`, `enter`, `escape`, `fire`, `accept`, `cancel`, `reset` and the rest are what the React layer calls. Most apps never make one.

<!-- snippet: api/machine/createMachine.ts -->

```ts
import { createMachine } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';

// <VimKeys> makes one for you; make your own to drive the state without React.
const machine = createMachine(keymap, () => ({ approve: () => undefined }));
machine.enter('decide');
machine.state().mode; // 'decide'
machine.escape();
```

### COUNT_MAX

The largest count, 999. A stuck key cannot queue thousands.

<!-- snippet: api/machine/COUNT_MAX.ts -->

```ts
import { COUNT_MAX } from '@website_psychiatrist/vimkit-react';

COUNT_MAX; // 999: typing more digits stops there
```

## React

### VimKeys

`<VimKeys keymap host ...>` registers the keys and provides `useVim()` to its children. Props: `keymap`, `host`, `enabled`, `view`, `vim`, `commands`, `extra`, `blocked`, `yieldTo`, `mode`, `onModeChange`, `children`. `enabled={false}` registers nothing and clears a pending confirm.

<!-- snippet: api/react/VimKeys.tsx -->

```tsx
import { VimKeys } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';

export const App = () => (
  <VimKeys keymap={keymap} host={{ approve: () => undefined }} view="list" vim>
    <main />
  </VimKeys>
);
```

### useVimKeys

`useVimKeys(settings): VimKeysApi` takes the same settings without `children`, registers the keys and returns `{ machine, state, keymap, view, vim, label, rows }`. Use it when you need no provider.

<!-- snippet: api/react/useVimKeys.tsx -->

```tsx
import { useVimKeys } from '@website_psychiatrist/vimkit-react';
import { keymap } from '../../concepts/modes';

export function Page() {
  const { label } = useVimKeys({ keymap, host: { approve: () => undefined } });
  return <p>{label}</p>;
}
```

### useVim, useVimState, useVimMachine and VimCtx

Inside `<VimKeys>`, `useVim()` returns the same object as `useVimKeys`. `useVimState()` and `useVimMachine()` return its parts. They throw outside a provider. `VimCtx` is the context itself.

<!-- snippet: api/react/useVim.tsx -->

```tsx
import { useVim, useVimMachine, useVimState, VimCtx } from '@website_psychiatrist/vimkit-react';

export function Badge() {
  const { label, rows } = useVim();
  const { pending } = useVimState();
  const machine = useVimMachine();
  return (
    <button onClick={() => machine.escape()}>
      {label} {rows.length} {pending?.prompt}
    </button>
  );
}

export { VimCtx };
```

### isField and SEQUENCE_MS

`isField(element)` is the test for "a field has focus". `SEQUENCE_MS` (1000) is TanStack's wait between the chords of a sequence.

<!-- snippet: api/react/isField.ts -->

```ts
import { isField, SEQUENCE_MS } from '@website_psychiatrist/vimkit-react';

isField(document.activeElement); // true in an input, textarea, select or contenteditable
SEQUENCE_MS; // 1000: how long a half-typed sequence waits
```

## Types

`Chord`, `Keys`, `When`, `Ctx`, `Handler`, `Binding`, `ModeDef`, `Keymap`, `Row`, `RowOptions`, `Section`, `Conflict`, `Entry`, `Cell`, `Pending`, `VimState`, `Control`, `Machine`, `Commands`, `VimKeysSettings`, `VimKeysApi` and `VimKeysProps`.

A `Handler` receives `ctx: { host, count, counted, mode, key }` and may return `false` for "not handled".
