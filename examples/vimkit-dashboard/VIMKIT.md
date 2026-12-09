# vimkit-dashboard

The [shadcn-admin](https://github.com/satnaing/shadcn-admin) dashboard with vimkit-react added.
The first commit of this folder is the pristine upstream copy; every later commit is the
integration, so `git diff ed0a706..HEAD -- examples/vimkit-dashboard` is what a team changes to
adopt the library. The integration code is in `src/keys/`.

There is no backend and no database: the data is fake and lives in the frontend, so there is
nothing to sign in to. Open any page directly.

## Run

From the repo root: `just preview`. It builds the library, starts the dev server with devenv
(process name `vimkit-dashboard`, port 18779 or the next free one), and opens the URL it wrote to
`examples/vimkit-dashboard/.devenv/state/url`. Stop it with `just preview-down`.

Without devenv: `pnpm build` at the root, then `pnpm --dir examples/vimkit-dashboard install` and
`pnpm --dir examples/vimkit-dashboard dev`.

## What to press

Start on Tasks (`g t` from anywhere). The mode and the keys of the mode are at the bottom.

1. `?` opens the help sheet; `Esc` closes it.
2. `j`, `k` or the arrows move the highlighted row. `3j` moves three, `gg` goes to the first row,
   `G` to the last, `5G` to the fifth.
3. `x` selects the row. The bulk toolbar appears.
4. `Enter` opens the row in the edit drawer. While it is open, keys do nothing to the page.
5. `d` enters decide mode. `a` marks the selected rows done and stays in decide mode.
6. `d` then `x` asks "Delete the selected tasks?". `Esc` cancels, `Enter` deletes.
7. `e` enters edit mode: `n` opens a new task, `Enter` edits the row.
8. `/` opens the command menu. Typing `j` or `g` in it types the letter.
9. `g d`, `g t`, `g u`, `g c` go to Dashboard, Tasks, Users and Chats.
10. Click the gear icon, then turn "Vim keys" off. Arrows and `Enter` still work in the tables;
    the letters no longer do anything.

The Users page has the same keys. Typing in a field (the filter box, a form) always types.

## Tests

`pnpm --dir examples/vimkit-dashboard test` runs upstream's tests and ours (`src/keys/*.test.*`)
in headless Chromium. If Chromium is missing, run
`pnpm --dir examples/vimkit-dashboard test:browser:install` once.
