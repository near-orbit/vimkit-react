/** What the table on the current page lets the keys do. A page registers it while it is mounted. */
export interface RowsApi {
  move(delta: number): void
  toTop(): void
  toBottom(): void
  toRow(oneBased: number): void
  toggleSelect(): void
  open(): void
  create(): void
  approve(): void
  remove(): void
}

/** The `ctx.host` of every binding: what the keys may ask of the app. */
export interface KeysHost {
  navigate(to: string): void
  search(): void
  help(): void
  rows: RowsApi | null
}
