export const SIZE = 10
export const CELLS = SIZE * SIZE
export const N = 1
export const E = 2
export const S = 4
export const W = 8
export type Dir = 1 | 2 | 4 | 8
export const DIRS: Dir[] = [N, E, S, W]

const STEP: Record<Dir, number> = { [N]: -SIZE, [E]: 1, [S]: SIZE, [W]: -1 }
export const OPPOSITE: Record<Dir, Dir> = { [N]: S, [E]: W, [S]: N, [W]: E }

export const rowOf = (cell: number) => Math.floor(cell / SIZE)
export const columnOf = (cell: number) => cell % SIZE
export const step = (cell: number, dir: Dir) => cell + STEP[dir]

export function inside(cell: number, dir: Dir) {
  if (dir === N) return rowOf(cell) > 0
  if (dir === S) return rowOf(cell) < SIZE - 1
  if (dir === E) return columnOf(cell) < SIZE - 1
  return columnOf(cell) > 0
}
