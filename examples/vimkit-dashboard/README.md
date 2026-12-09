# vimkit-dashboard

The [shadcn-admin](https://github.com/satnaing/shadcn-admin) dashboard with vimkit-react added.
The first commit of this folder is the pristine upstream copy; every later commit is the
integration, so `git diff ed0a706..HEAD -- examples/vimkit-dashboard` is what a team changes to
adopt the library.

There is no backend and no database: the data is fake and lives in the frontend.

## Run

From the repo root: `just preview` (builds the library, starts the dev server with devenv, opens
http://localhost:18740). Stop it with `just preview-down`.

Without devenv: `pnpm build`, then `pnpm --dir examples/vimkit-dashboard install` and
`pnpm --dir examples/vimkit-dashboard dev`.
