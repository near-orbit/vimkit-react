import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { renderApp } from './renderApp'

const cursorIndex = () =>
  [...document.querySelectorAll('tbody tr')].findIndex((row) =>
    row.hasAttribute('data-cursor')
  )
const statusLine = () =>
  document.querySelector('[role="status"][aria-label="Keys"]')?.textContent ??
  ''

afterEach(() => localStorage.clear())

describe('go-to sequences', () => {
  it('g then t goes to tasks, and g alone does nothing', async () => {
    const { screen, router } = await renderApp('/')
    await userEvent.keyboard('g')
    expect(router.state.location.pathname).toBe('/')
    await userEvent.keyboard('t')
    await expect
      .element(screen.getByRole('heading', { name: 'Tasks' }))
      .toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/tasks')
  })
})

describe('guards', () => {
  it('opens the command menu with / and types j and g into it', async () => {
    const { screen, router } = await renderApp('/tasks')
    await userEvent.keyboard('/')
    const input = screen.getByPlaceholder('Type a command or search...')
    await expect.element(input).toBeInTheDocument()
    await userEvent.keyboard('jg')
    await expect.element(input).toHaveValue('jg')
    expect(router.state.location.pathname).toBe('/tasks')
  })

  it('ignores j while the edit drawer is open', async () => {
    const { screen } = await renderApp('/tasks')
    await expect.poll(cursorIndex).toBe(0)
    await userEvent.keyboard('{Enter}')
    await expect
      .element(screen.getByRole('dialog', { name: 'Update Task' }))
      .toBeInTheDocument()
    await userEvent.keyboard('j')
    expect(cursorIndex()).toBe(0)
  })

  it('lets Enter activate the focused button of a dialog', async () => {
    const { screen } = await renderApp('/tasks')
    await userEvent.click(screen.getByRole('button', { name: /SN/ }))
    await userEvent.click(screen.getByRole('menuitem', { name: /sign out/i }))
    const cancel = screen.getByRole('button', { name: 'Cancel' })
    await expect.element(cancel).toBeInTheDocument()
    await userEvent.keyboard('{Enter}')
    await expect.element(cancel).not.toBeInTheDocument()
    await expect
      .element(screen.getByRole('dialog', { name: 'Update Task' }))
      .not.toBeInTheDocument()
  })

  it('types d in a form field and does not enter decide mode', async () => {
    const { screen } = await renderApp('/tasks')
    const field = screen.getByPlaceholder('Filter by title or ID...')
    await userEvent.click(field)
    await userEvent.keyboard('d')
    await expect.element(field).toHaveValue('d')
    expect(statusLine()).not.toContain('DECIDE')
    expect(statusLine()).toContain('INSERT')
  })
})
