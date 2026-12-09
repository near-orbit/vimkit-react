import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { renderApp } from './renderApp'

const bodyRows = () => [...document.querySelectorAll('tbody tr')]
const cursorIndex = () =>
  bodyRows().findIndex((row) => row.hasAttribute('data-cursor'))
const selectedCount = () =>
  bodyRows().filter((row) => row.getAttribute('data-state') === 'selected')
    .length
const statusLine = () =>
  document.querySelector('[role="status"][aria-label="Keys"]')?.textContent ??
  ''
// A real keyboard sends Shift with a capital letter; a bare 'G' is what Caps Lock sends.
const SHIFT_G = '{Shift>}G{/Shift}'
const firstRow = () => bodyRows()[0]?.textContent

afterEach(() => localStorage.clear())

describe('tasks table on the keys', () => {
  it('moves the row cursor with counts, gg, G and 5G', async () => {
    await renderApp('/tasks')
    await expect.poll(cursorIndex).toBe(0)
    await userEvent.keyboard('j')
    await expect.poll(cursorIndex).toBe(1)
    await userEvent.keyboard('3j')
    await expect.poll(cursorIndex).toBe(4)
    await userEvent.keyboard('k')
    await expect.poll(cursorIndex).toBe(3)
    await userEvent.keyboard(SHIFT_G)
    await expect.poll(cursorIndex).toBe(bodyRows().length - 1)
    await userEvent.keyboard('gg')
    await expect.poll(cursorIndex).toBe(0)
    await userEvent.keyboard(`5${SHIFT_G}`)
    await expect.poll(cursorIndex).toBe(4)
  })

  it('selects and unselects the row with x', async () => {
    await renderApp('/tasks')
    await expect.poll(cursorIndex).toBe(0)
    await userEvent.keyboard('x')
    await expect.poll(selectedCount).toBe(1)
    await userEvent.keyboard('x')
    await expect.poll(selectedCount).toBe(0)
  })

  it('opens the edit drawer with Enter', async () => {
    const { screen } = await renderApp('/tasks')
    await expect.poll(cursorIndex).toBe(0)
    await userEvent.keyboard('{Enter}')
    await expect
      .element(screen.getByRole('dialog', { name: 'Update Task' }))
      .toBeInTheDocument()
  })

  it('approves the selected rows and stays in decide mode', async () => {
    await renderApp('/tasks')
    await expect.poll(cursorIndex).toBe(0)
    const notDone = bodyRows().findIndex(
      (row) => !/Done/.test(row.textContent ?? '')
    )
    await userEvent.keyboard(`${notDone + 1}${SHIFT_G}`)
    await userEvent.keyboard('x')
    await userEvent.keyboard('d')
    await userEvent.keyboard('a')
    await expect.poll(() => bodyRows()[notDone]?.textContent).toMatch(/Done/)
    expect(statusLine()).toContain('DECIDE')
  })

  it('asks before deleting and keeps the rows on Esc', async () => {
    await renderApp('/tasks')
    await expect.poll(cursorIndex).toBe(0)
    const before = firstRow()
    await userEvent.keyboard('x')
    await userEvent.keyboard('d')
    await userEvent.keyboard('x')
    await expect.poll(statusLine).toContain('Delete the selected tasks?')
    await userEvent.keyboard('{Escape}')
    await expect.poll(statusLine).not.toContain('Delete the selected tasks?')
    expect(firstRow()).toBe(before)
  })

  it('deletes the selected rows on Enter', async () => {
    await renderApp('/tasks')
    await expect.poll(cursorIndex).toBe(0)
    const before = firstRow()
    await userEvent.keyboard('x')
    await userEvent.keyboard('d')
    await userEvent.keyboard('x')
    await userEvent.keyboard('{Enter}')
    await expect.poll(firstRow).not.toBe(before)
  })
})

describe('users table on the keys', () => {
  it('moves the cursor and opens the edit dialog', async () => {
    const { screen } = await renderApp('/users')
    await expect.poll(cursorIndex).toBe(0)
    await userEvent.keyboard('2j')
    await expect.poll(cursorIndex).toBe(2)
    await userEvent.keyboard('{Enter}')
    await expect
      .element(screen.getByRole('dialog', { name: 'Edit User' }))
      .toBeInTheDocument()
  })
})
