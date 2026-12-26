import { CELLS } from '../engine/grid'
import { CROSSED, EMPTY, FILLED, deduce, isSolved, rowsLosingFill, type Cell, type Nonogram } from '../engine/nonogram'
import { NEW_PROGRESS, type Progress } from './maze-game'

export type NonogramGame = Progress & {
  mode: 'nonogram'
  cells: Cell[]
  history: Cell[][]
  correctedRows: number[]
}

export type NonogramAction =
  | { type: 'paint'; cells: number[]; value: Cell; continued?: boolean }
  | { type: 'undo' }
  | { type: 'restart' }
  | { type: 'hint' }

const blank = () => new Array<Cell>(CELLS).fill(EMPTY)

export const newNonogramGame = (): NonogramGame => ({
  ...NEW_PROGRESS,
  mode: 'nonogram',
  cells: blank(),
  history: [],
  correctedRows: [],
})

const change = (nonogram: Nonogram, game: NonogramGame, cells: Cell[]): NonogramGame => ({
  ...game,
  cells,
  started: true,
  done: isSolved(nonogram.solution, cells),
  hinted: [],
  correctedRows: [...new Set([...game.correctedRows, ...rowsLosingFill(game.cells, cells)])],
})

function cellToReveal({ solution, rows, columns }: Nonogram, cells: Cell[]) {
  const wrong = cells.findIndex((value, i) => (value === FILLED && !solution[i]) || (value === CROSSED && solution[i]))
  if (wrong !== -1) return wrong
  const certain = deduce(rows, columns, cells).find(({ value }) => value === FILLED)
  return certain?.cell ?? solution.findIndex((filled, i) => filled && cells[i] !== FILLED)
}

export function playNonogram(nonogram: Nonogram, game: NonogramGame, action: NonogramAction): NonogramGame {
  if (game.done) return game
  switch (action.type) {
    case 'paint': {
      const cells = [...game.cells]
      for (const cell of action.cells) cells[cell] = action.value
      if (cells.every((value, i) => value === game.cells[i])) return game
      const history = action.continued ? game.history : [...game.history, game.cells]
      return { ...change(nonogram, game, cells), history }
    }
    case 'undo': {
      const cells = game.history[game.history.length - 1]
      if (!cells) return game
      return { ...change(nonogram, game, cells), history: game.history.slice(0, -1), undos: game.undos + 1 }
    }
    case 'restart':
      if (game.cells.every((value) => value === EMPTY)) return game
      return { ...change(nonogram, game, blank()), history: [...game.history, game.cells] }
    case 'hint': {
      const cell = cellToReveal(nonogram, game.cells)
      const cells = [...game.cells]
      cells[cell] = nonogram.solution[cell] ? FILLED : CROSSED
      return {
        ...change(nonogram, game, cells),
        history: [...game.history, game.cells],
        hints: game.hints + 1,
        hinted: [cell],
      }
    }
  }
}
