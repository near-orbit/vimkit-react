# Changelog

## Unreleased

- Uses TanStack Hotkeys 1.0 (`@tanstack/react-hotkeys` `^1.0.0`, was pinned to `0.35.0`). An app that
  also imports TanStack Hotkeys should be on 1.x, so both share one hotkey manager.

## 0.3.2

- Typing a capital `G` and then `g g` no longer loses the `gg` when the keymap also has a sequence
  starting with a key that is not a letter, such as `] u`.

## 0.3.1

- Every lowercase named key of the vimkit notation works (`arrowleft`, `arrowright`, `arrowup`,
  `arrowdown`, `home`, `end`, `pageup`, `pagedown`, `backspace`, `delete`); they used to reach
  TanStack unmapped and never fire. `ArrowLeft` as written still works.
- Typing a capital `G` and then `g g` no longer loses the `gg`: TanStack counted the capital as the
  first step of the sequence and the case check then refused it.
- An `inFields` binding is live only while typing and needs no `modes`. `checkKeymap` compares it
  only with other `inFields` bindings (findings carry `typing: true`, `mode: ''`), and rows made with
  `typing: true` list it whatever its `modes` say.
- A missing `isContentEditable` counts as false, with the `contenteditable` attribute as the
  fallback, so plain jsdom works without a shim.
- The shared vimkit conformance vectors run against the real `VimKeys` (`conformance/`,
  `pnpm sync:vectors <commit>`).
- README: notes from adopters on `Escape`, rows and `typing`, `format`, test environments and a host
  that owns the mode.

## 0.3.0

First public shape: keymap, machine, React adapter, rows, `checkKeymap`.
