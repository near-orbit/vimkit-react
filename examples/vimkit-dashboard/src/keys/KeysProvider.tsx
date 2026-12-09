import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import { VimKeys } from '@website_psychiatrist/vimkit-react'
import { useSearch } from '@/context/search-provider'
import { Dock } from './Dock'
import { HelpOverlay } from './HelpOverlay'
import { StatusLine } from './StatusLine'
import { commands } from './commands'
import type { KeysHost, RowsApi } from './host'
import { keymap } from './keymap'
import { RowsRegistry } from './rowsRegistry'
import { useVimSetting } from './useVimSetting'

// A dialog, a drawer, the command menu or an open menu owns the keyboard.
const OVERLAY = '[role="dialog"], [role="alertdialog"], [role="menu"]'
const blocked = () => document.querySelector(OVERLAY) !== null

// Enter on a focused button or link activates it; the `open` key must not take it.
const YIELD_TO = 'button, a, [role=menuitem]'

const VIEW_OF_PATH: Record<string, string> = {
  '/': 'dashboard',
  '/tasks': 'tasks',
  '/users': 'users',
  '/chats': 'chats',
  '/apps': 'apps',
}

interface KeysFrameProps {
  children: ReactNode
  view: string | undefined
  navigate: (to: string) => void
  openSearch: () => void
}

/** The keys, their status line, which-key dock and help sheet, with the app's side passed in. */
export function KeysFrame({
  children,
  view,
  navigate,
  openSearch,
}: KeysFrameProps) {
  const [vim] = useVimSetting()
  const [helpOpen, setHelpOpen] = useState(false)
  const rows = useRef<RowsApi | null>(null)

  const register = useCallback((api: RowsApi) => {
    rows.current = api
    return () => {
      if (rows.current === api) rows.current = null
    }
  }, [])

  const host = useMemo<KeysHost>(
    () => ({
      navigate,
      search: openSearch,
      help: () => setHelpOpen(true),
      get rows() {
        return rows.current
      },
    }),
    [navigate, openSearch]
  )

  return (
    <RowsRegistry value={register}>
      <VimKeys
        keymap={keymap}
        host={host}
        view={view}
        vim={vim}
        commands={commands}
        blocked={blocked}
        yieldTo={YIELD_TO}
      >
        {children}
        <Dock />
        <StatusLine />
        <HelpOverlay open={helpOpen} onOpenChange={setHelpOpen} />
      </VimKeys>
    </RowsRegistry>
  )
}

/** Mounts the keys inside the router and the search provider. */
export function KeysProvider({ children }: { children: ReactNode }) {
  const routerNavigate = useNavigate()
  const { setOpen } = useSearch()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const navigate = useCallback(
    (to: string) => void routerNavigate({ to }),
    [routerNavigate]
  )
  const openSearch = useCallback(() => setOpen(true), [setOpen])
  return (
    <KeysFrame
      view={VIEW_OF_PATH[pathname]}
      navigate={navigate}
      openSearch={openSearch}
    >
      {children}
    </KeysFrame>
  )
}
