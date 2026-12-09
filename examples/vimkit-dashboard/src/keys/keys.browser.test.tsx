import { useEffect } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { KeysFrame } from './KeysProvider'
import type { RowsApi } from './host'
import { useRegisterRows } from './rowsRegistry'
import { VIM_SETTING_KEY } from './useVimSetting'

function stubRows(open = vi.fn()): RowsApi {
  return {
    move: vi.fn(),
    toTop: vi.fn(),
    toBottom: vi.fn(),
    toRow: vi.fn(),
    toggleSelect: vi.fn(),
    open,
    create: vi.fn(),
    approve: vi.fn(),
    remove: vi.fn(),
  }
}

function Page({ rows }: { rows: RowsApi }) {
  const register = useRegisterRows()
  useEffect(() => register(rows), [register, rows])
  return <p>page</p>
}

const renderFrame = (rows: RowsApi) =>
  render(
    <KeysFrame view='tasks' navigate={vi.fn()} openSearch={vi.fn()}>
      <Page rows={rows} />
    </KeysFrame>
  )

afterEach(() => localStorage.removeItem(VIM_SETTING_KEY))

describe('mode chip and which-key panel', () => {
  it('shows NORMAL, EDIT after e and NORMAL after Esc', async () => {
    const screen = await renderFrame(stubRows())
    await expect
      .element(screen.getByText('NORMAL', { exact: true }))
      .toBeInTheDocument()
    await userEvent.keyboard('e')
    await expect
      .element(screen.getByText('EDIT', { exact: true }))
      .toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await expect
      .element(screen.getByText('NORMAL', { exact: true }))
      .toBeInTheDocument()
  })

  it('lists the keys of the current mode', async () => {
    const screen = await renderFrame(stubRows())
    await expect.element(screen.getByText('next row')).toBeInTheDocument()
    await userEvent.keyboard('d')
    await expect.element(screen.getByText('approve')).toBeInTheDocument()
    await expect.element(screen.getByText('next row')).toBeInTheDocument()
  })
})

describe('help overlay', () => {
  it('opens on ? and closes on Esc', async () => {
    const screen = await renderFrame(stubRows())
    await userEvent.keyboard('?')
    await expect
      .element(screen.getByRole('dialog', { name: 'Keys' }))
      .toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await expect
      .element(screen.getByRole('dialog', { name: 'Keys' }))
      .not.toBeInTheDocument()
  })
})

describe('with the vim keys off', () => {
  it('ignores j but Enter still opens the row, and arrows still move', async () => {
    localStorage.setItem(VIM_SETTING_KEY, 'false')
    const rows = stubRows()
    const screen = await renderFrame(rows)
    await userEvent.keyboard('j')
    expect(rows.move).not.toHaveBeenCalled()
    await userEvent.keyboard('{ArrowDown}')
    expect(rows.move).toHaveBeenCalledWith(1)
    await userEvent.keyboard('{Enter}')
    expect(rows.open).toHaveBeenCalledTimes(1)
    await expect
      .element(screen.getByText('NORMAL', { exact: true }))
      .toBeInTheDocument()
  })
})
