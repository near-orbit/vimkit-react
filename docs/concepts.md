# Concepts

One table feeds everything: the keys that run, the which-key hint, the help sheet and the mode chip. Each section below is one field or rule of that table.

## One table feeds everything

You write bindings once. `whichKeyRows`, `helpSections` and `modeLabel` read the same keymap that `<VimKeys>` registers, so a hint cannot list a key that does nothing.

<!-- snippet: concepts/one-table.tsx -->

```tsx
import { helpSections, modeLabel, whichKeyRows } from '@website_psychiatrist/vimkit-react';
import { keymap } from './modes';

// The same table the keys run from feeds every display of them.
export const hints = whichKeyRows(keymap, 'decide');
export const help = helpSections(keymap, { vim: true });
export const chip = modeLabel(keymap, 'decide');
```

## Modes

A mode is a named scope. `normal` is home. A mode other than home has an `enter` key, pressed from home, and `Esc` returns.

In decide mode the key `a` approves. In normal mode it does nothing.

<!-- snippet: concepts/modes.ts -->

```ts
import { defineKeymap } from '@website_psychiatrist/vimkit-react';

interface Host {
  approve(): void;
}

export const keymap = defineKeymap<Host>({
  modes: { normal: {}, decide: { enter: 'd', label: 'decide' } },
  bindings: [{ keys: 'a', modes: ['decide'], help: 'approve', run: (ctx) => ctx.host.approve() }],
});
```

A mode stays active after an action until `Esc`, so `d a a a` approves three times.

## Views

A view is a screen or page. List the valid views in `defineKeymap`, give a binding `views`, and it is live only while `<VimKeys view>` is one of them.

<!-- snippet: concepts/views.ts -->

```ts
import { defineKeymap } from '@website_psychiatrist/vimkit-react';

export const keymap = defineKeymap({
  views: ['list', 'detail'],
  modes: { normal: {} },
  bindings: [
    { keys: 'j', modes: ['normal'], views: ['list'], help: 'next row', command: 'down' },
    { keys: 'Escape', modes: ['normal'], views: ['detail'], help: 'back', command: 'back' },
  ],
});
```

## When: the vim setting

Some people want arrows and Enter but no letters. `when` decides which bindings stay.

- `'vim'` (the default): live with the vim setting on.
- `'plain'`: live only with it off.
- `'always'`: live in both.

<!-- snippet: concepts/when.ts -->

```ts
import { defineKeymap } from '@website_psychiatrist/vimkit-react';

export const keymap = defineKeymap({
  modes: { normal: {} },
  bindings: [
    // Live with the vim setting on (the default for `when`).
    { keys: 'j', modes: ['normal'], help: 'next', command: 'down' },
    // Live only with it off, so the arrows still work for people who turn vim keys off.
    { keys: 'ArrowDown', modes: ['normal'], when: 'plain', help: 'next', command: 'down' },
    // Live in both.
    { keys: 'Enter', modes: ['normal'], when: 'always', help: 'open', command: 'open' },
  ],
});
```

With `vim={false}` the mode enter keys are dropped too.

## Alternates

`alt` adds more triggers for one binding. `ctx.key` is the key that was actually pressed.

<!-- snippet: concepts/alternates.ts -->

```ts
import { defineKeymap } from '@website_psychiatrist/vimkit-react';

export const keymap = defineKeymap({
  modes: { normal: {} },
  bindings: [{ keys: 'j', alt: ['ArrowDown'], modes: ['normal'], help: 'next', command: 'down' }],
});
```

## Commands

A binding may name a `command` instead of carrying a `run`. `<VimKeys commands>` supplies the handler. A command with no handler registers nothing, so the key stays the browser's.

A handler may return `false` to say it did not handle the key. The key then stays the browser's too.

<!-- snippet: concepts/commands.tsx -->

```tsx
import { defineKeymap, VimKeys, type Commands } from '@website_psychiatrist/vimkit-react';

interface Host {
  rows: string[];
}

const keymap = defineKeymap<Host>({
  modes: { normal: {} },
  bindings: [{ keys: 'Enter', modes: ['normal'], when: 'always', help: 'open', command: 'open' }],
});

// Without a handler for `open` the binding registers nothing and Enter stays the browser's.
const commands: Commands<Host> = {
  open: (ctx) => (ctx.host.rows.length ? undefined : false),
};

export const Page = () => <VimKeys keymap={keymap} host={{ rows: [] }} commands={commands} />;
```

## Counts

`count: true` lets a digit prefix the binding: `3j`. `ctx.count` is 1 when none was typed, and `ctx.counted` tells `1G` from `G`. A count stops at 999.

<!-- snippet: concepts/counts.ts -->

```ts
import { defineKeymap } from '@website_psychiatrist/vimkit-react';

interface Host {
  move(delta: number): void;
  toRow(oneBased: number): void;
  toEnd(): void;
}

export const keymap = defineKeymap<Host>({
  modes: { normal: {} },
  bindings: [
    { keys: 'j', modes: ['normal'], count: true, help: 'down', run: (c) => c.host.move(c.count) },
    {
      keys: 'G',
      modes: ['normal'],
      count: true,
      help: 'last row, or row N',
      // 5G and G both reach the handler; ctx.counted tells them apart.
      run: (c) => (c.counted ? c.host.toRow(c.count) : c.host.toEnd()),
    },
  ],
});
```

## Sequences

`'g g'` is a sequence of two chords. A sequence and a shorter binding on its first key conflict, unless the sequence says `after: true`: the first press runs the short binding and the second completes the sequence.

<!-- snippet: concepts/sequences.ts -->

```ts
import { defineKeymap } from '@website_psychiatrist/vimkit-react';

export const keymap = defineKeymap({
  modes: { normal: {} },
  bindings: [
    { keys: 'g g', modes: ['normal'], help: 'first row', command: 'top' },
    { keys: 'g t', modes: ['normal'], help: 'go to tasks', command: 'goTasks' },
    // `after` lets a sequence share its first key with a shorter binding on that key.
    { keys: 'g', modes: ['normal'], help: 'select group', command: 'group' },
    { keys: 'g d', modes: ['normal'], after: true, help: 'delete group', command: 'removeGroup' },
  ],
});
```

## Confirm

`confirm: { prompt }` asks before it runs. `Enter` runs it and `Esc` cancels. While the question waits, every other key is consumed. The prompt is in `useVim().state.pending`.

<!-- snippet: concepts/confirm.ts -->

```ts
import { defineKeymap } from '@website_psychiatrist/vimkit-react';

interface Host {
  remove(): void;
}

export const keymap = defineKeymap<Host>({
  modes: { normal: {}, decide: { enter: 'd' } },
  bindings: [
    {
      keys: 'x',
      modes: ['decide'],
      help: 'delete',
      confirm: { prompt: 'Delete the selected rows?' },
      run: (c) => c.host.remove(),
    },
  ],
});
```

## Typing

While a text field has focus, only bindings with `inFields: true` run, and the label reads `INSERT`. An `inFields` binding belongs to no mode: it needs no `modes` (`modes: []` is fine), it is live in every mode while typing, and `checkKeymap` compares it only with other `inFields` bindings. `Esc` blurs the field. A field is a text-like input, a textarea, a select or a contenteditable element; where `isContentEditable` is missing (jsdom) the `contenteditable` attribute decides.

<!-- snippet: concepts/typing.ts -->

```ts
import { defineKeymap } from '@website_psychiatrist/vimkit-react';

export const keymap = defineKeymap({
  modes: { normal: {} },
  bindings: [
    // Live only while a field has focus, in any mode, so it names no mode.
    { keys: 'ctrl+Enter', modes: [], inFields: true, help: 'send', command: 'send' },
  ],
});
```

## Blocked and yieldTo

`blocked()` is read at key time. While it is true no binding runs, and a count and a half-typed sequence are forgotten.

`yieldTo` is a selector. Enter and Space inside a matching element, or inside a descendant of one, are left to it. A focused button then still activates on Enter.

<!-- snippet: concepts/guards.tsx -->

```tsx
import { VimKeys } from '@website_psychiatrist/vimkit-react';
import { keymap } from './modes';

const dialogOpen = () => document.querySelector('[role="dialog"]') !== null;

export const App = () => (
  <VimKeys
    keymap={keymap}
    host={{ approve: () => undefined }}
    // No binding runs while a dialog is open; the mode and a pending confirm stay.
    blocked={dialogOpen}
    // Enter and Space inside these elements belong to the element.
    yieldTo="button, a"
  />
);
```

## Escape

`Escape` is always registered, whatever the keymap lists, and it always prevents the default. It blurs a focused field, else cancels a confirm, clears a count or returns to the home mode. Plan on the browser never seeing an `Escape` that vimkit is listening for.

## Late

`late: true` runs after other handlers have had the key, and not at all when one of them called `preventDefault`. Use it for Enter when a picker may take it first.

<!-- snippet: concepts/late.ts -->

```ts
import { defineKeymap } from '@website_psychiatrist/vimkit-react';

export const keymap = defineKeymap({
  modes: { normal: {} },
  bindings: [
    // Runs after other handlers have had the key; skipped when one called preventDefault.
    { keys: 'Enter', modes: ['normal'], late: true, when: 'always', help: 'open', command: 'open' },
  ],
});
```

## Notation

`'j'` is the key `j`. `'G'` is the key `G`, with Shift or Caps Lock. `'ctrl+d'` is a chord. `'g g'` is a sequence. Named keys may be written in lowercase: `'enter'` and `'arrowdown'` are the keys `Enter` and `ArrowDown`. A single letter matches by the typed case, so `G` never fires on `g`; a `G` typed without the Shift flag (Caps Lock, user-event) still counts as `G`, and `g g` keeps working after it.

<!-- snippet: concepts/notation.ts -->

```ts
import { parseKeys } from '@website_psychiatrist/vimkit-react';

parseKeys('j'); // the key j
parseKeys('G'); // Shift+G
parseKeys('ctrl+d'); // a chord with a modifier
parseKeys('g g'); // a sequence of two chords
parseKeys(['g', 'g']); // the same sequence as an array
parseKeys('enter'); // named keys may be written in lowercase too
parseKeys('arrowdown'); // the same key as 'ArrowDown'
```

```

```
