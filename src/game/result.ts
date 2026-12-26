import { DIRS, E, N, S, W, step, type Dir } from '../engine/grid'
import { distanceBetween, type Maze } from '../engine/maze'
import { FILLED, CROSSED, type Nonogram } from '../engine/nonogram'
import { keysFound, newMazeGame, type MazeGame } from './maze-game'
import { newNonogramGame, type NonogramGame } from './nonogram-game'

export type Common = { seconds: number; hints: number; undos: number }
export type MazeResult = Common & { route: string }
export type NonogramResult = Common & { correctedRows: number[] }
export type DayResults = { maze?: MazeResult; nonogram?: NonogramResult }

const LETTERS: Record<Dir, string> = { [N]: 'N', [E]: 'E', [S]: 'S', [W]: 'W' }

export const encodeRoute = (trail: number[]) =>
  trail
    .slice(1)
    .map((cell, i) => LETTERS[DIRS.find((dir) => step(trail[i], dir) === cell)!])
    .join('')

export function decodeRoute(maze: Maze, route: string) {
  const trail = [maze.start]
  for (const letter of route) {
    const at = trail[trail.length - 1]
    const dir = DIRS.find((option) => LETTERS[option] === letter)
    if (!dir || !(maze.open[at] & dir)) return null
    trail.push(step(at, dir))
  }
  return trail
}

const common = ({ seconds, hints, undos }: Common): Common => ({ seconds, hints, undos })

export const mazeResult = (game: MazeGame): MazeResult => ({ ...common(game), route: encodeRoute(game.trail) })
export const nonogramResult = (game: NonogramGame): NonogramResult => ({
  ...common(game),
  correctedRows: game.correctedRows,
})

export function finishedMaze(maze: Maze, result: MazeResult): MazeGame | null {
  const trail = decodeRoute(maze, result.route)
  if (!trail || trail[trail.length - 1] !== maze.exit || keysFound(maze, trail).length < maze.keys.length) return null
  return { ...newMazeGame(maze), ...common(result), trail, started: true, done: true }
}

export const finishedNonogram = (nonogram: Nonogram, result: NonogramResult): NonogramGame => ({
  ...newNonogramGame(),
  ...common(result),
  cells: nonogram.solution.map((filled) => (filled ? FILLED : CROSSED)),
  correctedRows: result.correctedRows,
  started: true,
  done: true,
})

export function detours(maze: Maze, trail: number[]) {
  const left = [...maze.keys]
  const extra: number[] = []
  let from = 0
  trail.forEach((cell, i) => {
    const key = left.indexOf(cell)
    if (key === -1 && i !== trail.length - 1) return
    if (key !== -1) left.splice(key, 1)
    extra.push(i - from - distanceBetween(maze.open, trail[from], cell))
    from = i
  })
  return extra
}
