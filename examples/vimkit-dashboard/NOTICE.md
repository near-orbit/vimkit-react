# Notice

This directory is a copy of [satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin), an open source admin dashboard (MIT licence, see `LICENSE`).

- Pinned commit: `de00d9aecf83d50a2aba9770fdf25c4811b39281` (2026-12-04)
- The first commit that adds this directory is the pristine copy. Every later commit in this directory is the vimkit-react integration, so `git diff <pristine>..HEAD -- examples/vimkit-dashboard` shows exactly what a team changes to adopt vimkit-react.
- Upgrade by re-vendoring: replace the copy with a new commit, record the commit here, then rebase the integration commits on it.

## Integration commits

The commits after the pristine copy, oldest first:

- 60d010e example: link vimkit-react and add a preview recipe
- f5b7acb example: one keymap for the dashboard
- af3d595 example: provider, status line, which-key dock and help
- 438a868 example: tasks and users tables on the keys
- 2d6569c example: go-to sequences, search and guards
- 385c98e example: preview recipe and walkthrough in the README
