# Notice

This directory is a copy of [satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin), an open source admin dashboard (MIT licence, see `LICENSE`).

- Pinned commit: `de00d9aecf83d50a2aba9770fdf25c4811b39281` (2026-12-04)
- The first commit that adds this directory is the pristine copy. Every later commit in this directory is the vimkit-react integration, so `git diff <pristine>..HEAD -- examples/vimkit-dashboard` shows exactly what a team changes to adopt vimkit-react.
- Upgrade by re-vendoring: replace the copy with a new commit, record the commit here, then rebase the integration commits on it.
