import { createContext, useContext } from 'react'
import type { RowsApi } from './host'

type Register = (rows: RowsApi) => () => void

export const RowsRegistry = createContext<Register | null>(null)

/** `register(api)` tells the keys what the table on this page offers, and returns the way to take it back. */
export function useRegisterRows(): Register {
  const register = useContext(RowsRegistry)
  if (!register) throw new Error('useRegisterRows needs <KeysProvider>')
  return register
}
