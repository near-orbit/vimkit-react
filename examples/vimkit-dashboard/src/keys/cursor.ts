/** The highlighted row is an index into the rows of the current page. These keep it inside. */
const clamp = (index: number, rowCount: number): number =>
  Math.max(0, Math.min(index, rowCount - 1))

export const moveCursor = (
  index: number,
  delta: number,
  rowCount: number
): number => clamp(index + delta, rowCount)

export const toTop = (): number => 0

export const toBottom = (rowCount: number): number =>
  clamp(rowCount - 1, rowCount)

/** `5G` goes to the fifth row, counted from one as people count. */
export const toRow = (oneBased: number, rowCount: number): number =>
  clamp(oneBased - 1, rowCount)
