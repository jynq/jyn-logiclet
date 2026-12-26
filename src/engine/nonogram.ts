import { CELLS, DIRS, SIZE, inside, rowOf, step } from './grid'
import { createRandom } from './random'

export const EMPTY = 0
export const FILLED = 1
export const CROSSED = 2
export type Cell = 0 | 1 | 2

export type Nonogram = {
  seed: string
  attempts: number
  solution: boolean[]
  rows: number[][]
  columns: number[][]
}

type Line = { runs: number[]; cells: number[] }

const indices = Array.from({ length: SIZE }, (_, i) => i)
export const rowCells = (row: number) => indices.map((i) => row * SIZE + i)
export const columnCells = (column: number) => indices.map((i) => i * SIZE + column)

export function runsOf(line: boolean[]) {
  const runs: number[] = []
  let run = 0
  for (const filled of [...line, false]) {
    if (filled) run++
    else if (run) {
      runs.push(run)
      run = 0
    }
  }
  return runs
}

const cache = new Map<string, number[]>()

function arrangements(runs: number[]) {
  const key = runs.join()
  const cached = cache.get(key)
  if (cached) return cached
  const found: number[] = []
  const place = (index: number, from: number, mask: number) => {
    if (index === runs.length) {
      found.push(mask)
      return
    }
    const rest = runs.slice(index).reduce((sum, run) => sum + run + 1, -1)
    for (let at = from; at + rest <= SIZE; at++)
      place(index + 1, at + runs[index] + 1, mask | (((1 << runs[index]) - 1) << at))
  }
  place(0, 0, 0)
  cache.set(key, found)
  return found
}

function deduceLine({ runs, cells }: Line, known: Cell[]) {
  let filled = 0
  let crossed = 0
  cells.forEach((cell, i) => {
    if (known[cell] === FILLED) filled |= 1 << i
    if (known[cell] === CROSSED) crossed |= 1 << i
  })
  let always = (1 << SIZE) - 1
  let ever = 0
  for (const mask of arrangements(runs)) {
    if ((mask & filled) !== filled || mask & crossed) continue
    always &= mask
    ever |= mask
  }
  return cells.flatMap((cell, i): { cell: number; value: Cell }[] => {
    if (known[cell] !== EMPTY) return []
    if (always & (1 << i)) return [{ cell, value: FILLED }]
    return ever & (1 << i) ? [] : [{ cell, value: CROSSED }]
  })
}

const linesOf = (rows: number[][], columns: number[][]): Line[] => [
  ...rows.map((runs, i) => ({ runs, cells: rowCells(i) })),
  ...columns.map((runs, i) => ({ runs, cells: columnCells(i) })),
]

export const deduce = (rows: number[][], columns: number[][], known: Cell[]) =>
  linesOf(rows, columns).flatMap((line) => deduceLine(line, known))

export function solvableByLogic(rows: number[][], columns: number[][]) {
  const lines = linesOf(rows, columns)
  const known = new Array<Cell>(CELLS).fill(EMPTY)
  let changed = true
  while (changed) {
    changed = false
    for (const line of lines)
      for (const { cell, value } of deduceLine(line, known)) {
        known[cell] = value
        changed = true
      }
  }
  return known.every((cell) => cell !== EMPTY)
}

export const NONOGRAM_RULES = { minFilled: 42, maxFilled: 68 }

export function generateNonogram(day: string): Nonogram {
  for (let attempts = 1; ; attempts++) {
    const seed = `v1:nonogram:${day}:${attempts}`
    const random = createRandom(seed)
    const noise = Array.from({ length: CELLS }, () => random() < 0.54)
    const solution = noise.map((value, cell) => {
      const near = DIRS.filter((dir) => inside(cell, dir)).map((dir) => noise[step(cell, dir)])
      const share = near.filter(Boolean).length / near.length
      if (share > 0.5) return true
      return share < 0.3 ? false : value
    })
    const rows = indices.map((i) => runsOf(rowCells(i).map((cell) => solution[cell])))
    const columns = indices.map((i) => runsOf(columnCells(i).map((cell) => solution[cell])))
    const filled = solution.filter(Boolean).length
    if (filled < NONOGRAM_RULES.minFilled || filled > NONOGRAM_RULES.maxFilled) continue
    if ([...rows, ...columns].some((runs) => !runs.length)) continue
    if (solvableByLogic(rows, columns)) return { seed, attempts, solution, rows, columns }
  }
}

export const isSolved = (solution: boolean[], cells: Cell[]) =>
  solution.every((filled, i) => filled === (cells[i] === FILLED))

export const rowsLosingFill = (before: Cell[], after: Cell[]) => [
  ...new Set(before.flatMap((value, cell) => (value === FILLED && after[cell] !== FILLED ? [rowOf(cell)] : []))),
]
