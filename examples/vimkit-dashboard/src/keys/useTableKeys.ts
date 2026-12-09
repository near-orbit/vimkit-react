import { useEffect, useRef, useState } from 'react'
import { type Row, type Table } from '@tanstack/react-table'
import { moveCursor, toBottom, toRow, toTop } from './cursor'
import type { RowsApi } from './host'
import { useRegisterRows } from './rowsRegistry'

interface TableKeysOptions<T> {
  table: Table<T>
  onOpen: (item: T) => void
  onCreate: () => void
  onApprove: (items: T[]) => void
  onRemove: (items: T[]) => void
}

/**
 * Gives the keys the table on this page: a row cursor, selection, and the row actions.
 * Returns the cursor index so the table can mark that row.
 */
export function useTableKeys<T>(options: TableKeysOptions<T>): number {
  const register = useRegisterRows()
  const [cursor, setCursor] = useState(0)
  const rows = options.table.getRowModel().rows
  const rowCount = rows.length

  // The api below is registered once; it reads what changed on every render from here.
  const latest = useRef({ ...options, rows, cursor })
  useEffect(() => {
    latest.current = { ...options, rows, cursor }
  })

  useEffect(() => {
    const now = () => latest.current
    const cursorRow = (): Row<T> | undefined => now().rows[now().cursor]
    const targets = (): T[] => {
      const selected = now().table.getFilteredSelectedRowModel().rows
      const chosen = selected.length ? selected : [cursorRow()]
      return chosen.flatMap((row) => (row ? [row.original] : []))
    }
    const api: RowsApi = {
      move: (delta) =>
        setCursor((c) => moveCursor(c, delta, now().rows.length)),
      toTop: () => setCursor(toTop()),
      toBottom: () => setCursor(toBottom(now().rows.length)),
      toRow: (oneBased) => setCursor(toRow(oneBased, now().rows.length)),
      toggleSelect: () => cursorRow()?.toggleSelected(),
      open: () => {
        const row = cursorRow()
        if (row) now().onOpen(row.original)
      },
      create: () => now().onCreate(),
      approve: () => now().onApprove(targets()),
      remove: () => {
        now().onRemove(targets())
        now().table.resetRowSelection()
      },
    }
    return register(api)
  }, [register])

  return Math.min(cursor, Math.max(rowCount - 1, 0))
}
