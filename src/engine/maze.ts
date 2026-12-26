import { CELLS, DIRS, OPPOSITE, SIZE, inside, step, type Dir } from './grid'
import { createRandom, type Random } from './random'

export type Maze = {
  seed: string
  attempts: number
  open: number[]
  start: number
  exit: number
  keys: number[]
  shortest: number
  greedy: number
}

export const exitsFrom = (open: number[], cell: number) => DIRS.filter((dir) => open[cell] & dir)

function explore(open: number[], from: number) {
  const distance = new Array<number>(CELLS).fill(-1)
  const previous = new Array<number>(CELLS).fill(-1)
  const queue = [from]
  distance[from] = 0
  for (const cell of queue)
    for (const dir of exitsFrom(open, cell)) {
      const next = step(cell, dir)
      if (distance[next] !== -1) continue
      distance[next] = distance[cell] + 1
      previous[next] = cell
      queue.push(next)
    }
  return { distance, previous }
}

export const distanceBetween = (open: number[], from: number, to: number) => explore(open, from).distance[to]

function pathBetween(open: number[], from: number, to: number) {
  const { previous } = explore(open, from)
  const path = [to]
  while (path[0] !== from) path.unshift(previous[path[0]])
  return path
}

const orders = (items: number[]): number[][] =>
  items.length < 2
    ? [items]
    : items.flatMap((item) => orders(items.filter((other) => other !== item)).map((rest) => [item, ...rest]))

export function bestRoute(open: number[], from: number, keys: number[], exit: number) {
  const maps = new Map([from, ...keys].map((cell) => [cell, explore(open, cell).distance]))
  let stops: number[] = []
  let length = Infinity
  for (const order of orders(keys)) {
    const candidate = [from, ...order, exit]
    const total = candidate.slice(1).reduce((sum, stop, i) => sum + maps.get(candidate[i])![stop], 0)
    if (total < length) {
      length = total
      stops = candidate
    }
  }
  const path = [from]
  for (let i = 1; i < stops.length; i++) path.push(...pathBetween(open, stops[i - 1], stops[i]).slice(1))
  return { length, path }
}

function greedyLength(open: number[], start: number, keys: number[], exit: number) {
  let at = start
  let total = 0
  let left = keys
  while (left.length) {
    const { distance } = explore(open, at)
    const nearest = left.reduce((best, key) => (distance[key] < distance[best] ? key : best))
    total += distance[nearest]
    left = left.filter((key) => key !== nearest)
    at = nearest
  }
  return total + distanceBetween(open, at, exit)
}

const pick = <T>(items: T[], random: Random) => items[Math.floor(random() * items.length)]

function carve(random: Random) {
  const open = new Array<number>(CELLS).fill(0)
  const connect = (cell: number, dir: Dir) => {
    open[cell] |= dir
    open[step(cell, dir)] |= OPPOSITE[dir]
  }

  const stack = [Math.floor(random() * CELLS)]
  const seen = new Set(stack)
  while (stack.length) {
    const cell = stack[stack.length - 1]
    const options = DIRS.filter((dir) => inside(cell, dir) && !seen.has(step(cell, dir)))
    if (!options.length) {
      stack.pop()
      continue
    }
    const dir = pick(options, random)
    connect(cell, dir)
    seen.add(step(cell, dir))
    stack.push(step(cell, dir))
  }

  for (let cell = 0; cell < CELLS; cell++) {
    if (exitsFrom(open, cell).length > 1 || random() > 0.55) continue
    const walls = DIRS.filter((dir) => inside(cell, dir) && !(open[cell] & dir))
    if (walls.length) connect(cell, pick(walls, random))
  }
  return open
}

export const MAZE_RULES = { minSpread: 5, minShortest: 36, maxShortest: 64, minTrap: 4 }

export function generateMaze(day: string): Maze {
  for (let attempts = 1; ; attempts++) {
    const seed = `v1:maze:${day}:${attempts}`
    const random = createRandom(seed)
    const open = carve(random)
    const start = Math.floor(random() * SIZE) * SIZE
    const exit = Math.floor(random() * SIZE) * SIZE + SIZE - 1
    const keys: number[] = []
    while (keys.length < 3) {
      const cell = Math.floor(random() * CELLS)
      if (![start, exit, ...keys].includes(cell)) keys.push(cell)
    }

    const stops = [start, exit, ...keys]
    const spread = Math.min(
      ...stops.flatMap((from, i) => {
        const { distance } = explore(open, from)
        return stops.slice(i + 1).map((to) => distance[to])
      }),
    )
    const shortest = bestRoute(open, start, keys, exit).length
    const greedy = greedyLength(open, start, keys, exit)
    const fair =
      spread >= MAZE_RULES.minSpread &&
      shortest >= MAZE_RULES.minShortest &&
      shortest <= MAZE_RULES.maxShortest &&
      greedy - shortest >= MAZE_RULES.minTrap
    if (fair) return { seed, attempts, open, start, exit, keys, shortest, greedy }
  }
}
