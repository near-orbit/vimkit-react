# keys

The vimkit-react integration. Everything the library needs lives here; the few edits to upstream
files only mount it (`authenticated-layout.tsx`, `config-drawer.tsx`) or register a table
(`tasks-table.tsx`, `users-table.tsx`, `search-provider.tsx`).

- `keymap.ts`: the one table. It feeds key handling, the which-key panel, the help sheet and the mode chip.
- `commands.ts`: what each command id does, and `COMMANDS`, the list `checkKeymap` compares with.
- `host.ts`: `KeysHost`, what the keys may ask of the app, and `RowsApi`, what a table offers.
