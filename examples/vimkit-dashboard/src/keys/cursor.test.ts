import { describe, expect, it } from 'vitest'
import { moveCursor, toBottom, toRow, toTop } from './cursor'

describe('cursor', () => {
  it('moves down and up by a count', () => {
    expect(moveCursor(0, 3, 10)).toBe(3)
    expect(moveCursor(5, -2, 10)).toBe(3)
  })
  it('stops at the first and the last row', () => {
    expect(moveCursor(8, 5, 10)).toBe(9)
    expect(moveCursor(1, -5, 10)).toBe(0)
  })
  it('goes to the top and the bottom', () => {
    expect(toTop()).toBe(0)
    expect(toBottom(10)).toBe(9)
  })
  it('goes to a numbered row, counted from one and kept inside the page', () => {
    expect(toRow(5, 10)).toBe(4)
    expect(toRow(50, 10)).toBe(9)
  })
  it('has no row to rest on in an empty page', () => {
    expect(moveCursor(0, 1, 0)).toBe(0)
    expect(toBottom(0)).toBe(0)
  })
})
