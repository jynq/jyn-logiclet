import { CELLS, DIRS, step, type Dir } from '../engine/grid'
import { bestRoute, exitsFrom, type Maze } from '../engine/maze'

export type Progress = {
  seconds: number
  started: boolean
  done: boolean
  hints: number
  undos: number
  hinted: number[]
}

type Walk = { trail: number[]; moves: number[] }

export type MazeGame = Progress & Walk & { mode: 'maze'; abandoned: Walk[] }

export type MazeAction =
  | { type: 'step'; dir: Dir }
  | { type: 'slide'; dir: Dir }
  | { type: 'goTo'; cell: number }
  | { type: 'undo' }
  | { type: 'restart' }
  | { type: 'hint' }

export const NEW_PROGRESS: Progress = { seconds: 0, started: false, done: false, hints: 0, undos: 0, hinted: [] }

export const newMazeGame = (maze: Maze): MazeGame => ({
  ...NEW_PROGRESS,
  mode: 'maze',
  trail: [maze.start],
  moves: [],
  abandoned: [],
})

export const keysFound = (maze: Maze, trail: number[]) => maze.keys.filter((key) => trail.includes(key))

function slidePath(maze: Maze, from: number, first: Dir) {
  const path: number[] = []
  let at = from
  let dir = first
  while (maze.open[at] & dir && path.length < CELLS) {
    const back = at
    at = step(at, dir)
    path.push(at)
    const onward = exitsFrom(maze.open, at).filter((option) => step(at, option) !== back)
    if (onward.length !== 1 || at === maze.exit || maze.keys.includes(at)) break
    dir = onward[0]
  }
  return path
}

function straightPath(maze: Maze, from: number, to: number) {
  for (const dir of DIRS) {
    const path: number[] = []
    let at = from
    while (maze.open[at] & dir) {
      at = step(at, dir)
      path.push(at)
      if (at === to) return path
    }
  }
  return []
}

function advance(maze: Maze, game: MazeGame, path: number[]): MazeGame {
  if (!path.length) return game
  const trail = [...game.trail]
  const moves = [...game.moves, game.trail.length]
  for (const cell of path) {
    trail.push(cell)
    if (cell === maze.exit && keysFound(maze, trail).length === maze.keys.length)
      return { ...game, trail, moves, started: true, done: true, hinted: [] }
  }
  const at = trail[trail.length - 1]
  return { ...game, trail, moves, started: true, hinted: game.hinted.includes(at) ? game.hinted : [] }
}

const HINT_CELLS = 5

export function playMaze(maze: Maze, game: MazeGame, action: MazeAction): MazeGame {
  if (game.done) return game
  const at = game.trail[game.trail.length - 1]
  switch (action.type) {
    case 'step':
      return advance(maze, game, maze.open[at] & action.dir ? [step(at, action.dir)] : [])
    case 'slide':
      return advance(maze, game, slidePath(maze, at, action.dir))
    case 'goTo':
      return advance(maze, game, straightPath(maze, at, action.cell))
    case 'undo': {
      const undos = game.undos + 1
      if (game.trail.length > 1) {
        const length = game.moves[game.moves.length - 1] ?? game.trail.length - 1
        return { ...game, trail: game.trail.slice(0, length), moves: game.moves.slice(0, -1), undos, hinted: [] }
      }
      const walk = game.abandoned[game.abandoned.length - 1]
      return walk ? { ...game, ...walk, abandoned: game.abandoned.slice(0, -1), undos } : game
    }
    case 'restart':
      if (game.trail.length < 2) return game
      return {
        ...game,
        trail: [maze.start],
        moves: [],
        abandoned: [...game.abandoned, { trail: game.trail, moves: game.moves }],
        hinted: [],
      }
    case 'hint': {
      const left = maze.keys.filter((key) => !game.trail.includes(key))
      const { path } = bestRoute(maze.open, at, left, maze.exit)
      return { ...game, started: true, hints: game.hints + 1, hinted: path.slice(0, HINT_CELLS) }
    }
  }
}
