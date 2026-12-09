import { checkKeymap, whichKeyRows } from '@website_psychiatrist/vimkit-react'
import { describe, expect, it } from 'vitest'
import { COMMANDS } from './commands'
import { keymap } from './keymap'

const helps = (rows: { help: string }[]) => rows.map((r) => r.help)

describe('keymap', () => {
  it('has no conflicts and names only commands the app handles', () => {
    expect(checkKeymap(keymap, { commands: COMMANDS })).toEqual([])
  })

  it('lists movement, go-to and the mode keys on the tasks page', () => {
    const rows = helps(whichKeyRows(keymap, 'normal', { view: 'tasks' }))
    expect(rows).toEqual(
      expect.arrayContaining([
        'next row',
        'previous row',
        'dashboard',
        'tasks',
        'edit',
        'decide',
      ])
    )
  })

  it('lists no row movement on the dashboard', () => {
    const rows = helps(whichKeyRows(keymap, 'normal', { view: 'dashboard' }))
    expect(rows).not.toContain('next row')
    expect(rows).toContain('tasks')
  })

  it('keeps only open and the arrows with vim keys off', () => {
    const rows = whichKeyRows(keymap, 'normal', { view: 'tasks', vim: false })
    expect(rows.map((r) => r.keys)).toEqual([
      'arrowdown',
      'arrowup',
      'enter',
      '?',
    ])
  })

  it('asks before deleting', () => {
    const remove = keymap.bindings.find((b) => b.command === 'remove')
    expect(remove?.confirm?.prompt).toBe('Delete the selected tasks?')
  })
})
