import type { Commands, Handler } from '@website_psychiatrist/vimkit-react'
import type { KeysHost, RowsApi } from './host'

const GO_TO = {
  goDashboard: '/',
  goTasks: '/tasks',
  goUsers: '/users',
  goChats: '/chats',
}

/** A handler for a table key. Without a table on the page it declines and the key stays the browser's. */
const onRows =
  (
    act: (rows: RowsApi, ctx: Parameters<Handler<KeysHost>>[0]) => void
  ): Handler<KeysHost> =>
  (ctx) => {
    if (!ctx.host.rows) return false
    act(ctx.host.rows, ctx)
  }

const goTo =
  (path: string): Handler<KeysHost> =>
  (ctx) =>
    ctx.host.navigate(path)

export const commands: Commands<KeysHost> = {
  down: onRows((rows, ctx) => rows.move(ctx.count)),
  up: onRows((rows, ctx) => rows.move(-ctx.count)),
  top: onRows((rows) => rows.toTop()),
  bottom: onRows((rows, ctx) =>
    ctx.counted ? rows.toRow(ctx.count) : rows.toBottom()
  ),
  open: onRows((rows) => rows.open()),
  select: onRows((rows) => rows.toggleSelect()),
  create: onRows((rows) => rows.create()),
  approve: onRows((rows) => rows.approve()),
  remove: onRows((rows) => rows.remove()),
  search: (ctx) => ctx.host.search(),
  help: (ctx) => ctx.host.help(),
  ...Object.fromEntries(
    Object.entries(GO_TO).map(([name, path]) => [name, goTo(path)])
  ),
}

/** The names the keymap may use in `command`; `checkKeymap` compares against it. */
export const COMMANDS: readonly string[] = Object.keys(commands)
