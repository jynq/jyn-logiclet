export const SIZE = 10
export const N = 1
export const E = 2
export const S = 4
export const W = 8
export type Dir = 1 | 2 | 4 | 8
export const DIRS: Dir[] = [N, E, S, W]
const STEP: Record<Dir, number> = { 1: -SIZE, 2: 1, 4: SIZE, 8: -1 }
const OPPOSITE: Record<Dir, Dir> = { 1: 4, 2: 8, 4: 1, 8: 2 }

export type Maze = {
  open: number[]
  start: number
  exit: number
  keys: number[]
  par: number
  greedy: number
  route: number[]
  attempts: number
}

export type Nonogram = {
  solution: boolean[]
  rows: number[][]
  cols: number[][]
  attempts: number
}

function hash(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  h = Math.imul(h ^ (h >>> 16), 2246822507)
  return (h ^ (h >>> 13)) >>> 0
}

export function createRandom(seed: string) {
  let a = hash(seed)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const inside = (cell: number, dir: Dir) =>
  dir === N ? cell >= SIZE : dir === S ? cell < SIZE * (SIZE - 1) : dir === E ? cell % SIZE < SIZE - 1 : cell % SIZE > 0

export const step = (cell: number, dir: Dir) => cell + STEP[dir]
export const exits = (open: number[], cell: number) => DIRS.filter((dir) => open[cell]! & dir)

function walk(open: number[], from: number) {
  const distance = new Array<number>(open.length).fill(-1)
  const previous = new Array<number>(open.length).fill(-1)
  const queue = [from]
  distance[from] = 0
  for (const cell of queue)
    for (const dir of exits(open, cell)) {
      const next = step(cell, dir)
      if (distance[next] !== -1) continue
      distance[next] = distance[cell]! + 1
      previous[next] = cell
      queue.push(next)
    }
  return { distance, previous }
}

export function pathBetween(open: number[], from: number, to: number) {
  const { previous } = walk(open, from)
  const path = [to]
  while (path[0] !== from) path.unshift(previous[path[0]!]!)
  return path
}

const orders = (items: number[]): number[][] =>
  items.length < 2
    ? [items]
    : items.flatMap((item) => orders(items.filter((i) => i !== item)).map((rest) => [item, ...rest]))

export function bestRoute(maze: Pick<Maze, 'open' | 'exit'>, from: number, keys: number[]) {
  const maps = new Map([from, ...keys].map((cell) => [cell, walk(maze.open, cell).distance]))
  let best: number[] = []
  let par = Infinity
  for (const order of orders(keys)) {
    const stops = [from, ...order, maze.exit]
    const length = stops.slice(1).reduce((sum, stop, i) => sum + maps.get(stops[i]!)![stop]!, 0)
    if (length < par) {
      par = length
      best = stops
    }
  }
  const route = [from]
  for (let i = 1; i < best.length; i++) route.push(...pathBetween(maze.open, best[i - 1]!, best[i]!).slice(1))
  return { par, route }
}

function greedyLength(open: number[], start: number, keys: number[], exit: number) {
  let at = start
  let total = 0
  const left = [...keys]
  while (left.length) {
    const { distance } = walk(open, at)
    left.sort((a, b) => distance[a]! - distance[b]!)
    at = left.shift()!
    total += distance[at]!
  }
  return total + walk(open, at).distance[exit]!
}

function carve(random: () => number) {
  const open = new Array<number>(SIZE * SIZE).fill(0)
  const stack = [Math.floor(random() * open.length)]
  const seen = new Set(stack)
  const connect = (cell: number, dir: Dir) => {
    open[cell]! |= dir
    open[step(cell, dir)]! |= OPPOSITE[dir]
  }
  while (stack.length) {
    const cell = stack[stack.length - 1]!
    const options = DIRS.filter((dir) => inside(cell, dir) && !seen.has(step(cell, dir)))
    if (!options.length) {
      stack.pop()
      continue
    }
    const dir = options[Math.floor(random() * options.length)]!
    connect(cell, dir)
    seen.add(step(cell, dir))
    stack.push(step(cell, dir))
  }
  for (let cell = 0; cell < open.length; cell++) {
    if (exits(open, cell).length > 1 || random() > 0.55) continue
    const walls = DIRS.filter((dir) => inside(cell, dir) && !(open[cell]! & dir))
    if (walls.length) connect(cell, walls[Math.floor(random() * walls.length)]!)
  }
  return open
}

export function generateMaze(day: string): Maze {
  for (let attempts = 1; ; attempts++) {
    const random = createRandom(`v1:maze:${day}:${attempts}`)
    const open = carve(random)
    const start = Math.floor(random() * SIZE) * SIZE
    const exit = Math.floor(random() * SIZE) * SIZE + SIZE - 1
    const keys: number[] = []
    while (keys.length < 3) {
      const cell = Math.floor(random() * open.length)
      if (![start, exit, ...keys].includes(cell)) keys.push(cell)
    }
    const stops = [start, exit, ...keys]
    const spread = Math.min(
      ...stops.flatMap((a) => {
        const { distance } = walk(open, a)
        return stops.filter((b) => b !== a).map((b) => distance[b]!)
      }),
    )
    const { par, route } = bestRoute({ open, exit }, start, keys)
    const greedy = greedyLength(open, start, keys, exit)
    if (spread >= 5 && par >= 36 && par <= 64 && greedy - par >= 4)
      return { open, start, exit, keys, par, greedy, route, attempts }
  }
}

const line = (cells: boolean[], index: number, row: boolean) =>
  Array.from({ length: SIZE }, (_, i) => cells[row ? index * SIZE + i : i * SIZE + index]!)

export function clues(cells: boolean[]) {
  const runs: number[] = []
  let run = 0
  for (const cell of [...cells, false]) {
    if (cell) run++
    else if (run) {
      runs.push(run)
      run = 0
    }
  }
  return runs
}

const arrangementCache = new Map<string, number[]>()
function arrangements(runs: number[]): number[] {
  const key = runs.join()
  const cached = arrangementCache.get(key)
  if (cached) return cached
  const found: number[] = []
  const place = (index: number, from: number, mask: number) => {
    if (index === runs.length) {
      found.push(mask)
      return
    }
    const rest = runs.slice(index).reduce((sum, run) => sum + run + 1, -1)
    for (let at = from; at + rest <= SIZE; at++)
      place(index + 1, at + runs[index]! + 1, mask | (((1 << runs[index]!) - 1) << at))
  }
  place(0, 0, 0)
  arrangementCache.set(key, found)
  return found
}

function solvableByLogic(rows: number[][], cols: number[][]) {
  const known = new Array<number>(SIZE * SIZE).fill(0)
  let changed = true
  while (changed) {
    changed = false
    for (let index = 0; index < SIZE * 2; index++) {
      const isRow = index < SIZE
      const at = (i: number) => (isRow ? index * SIZE + i : i * SIZE + index - SIZE)
      let filled = 0
      let empty = 0
      for (let i = 0; i < SIZE; i++) {
        if (known[at(i)] === 1) filled |= 1 << i
        if (known[at(i)] === 2) empty |= 1 << i
      }
      let always = (1 << SIZE) - 1
      let ever = 0
      for (const mask of arrangements(isRow ? rows[index]! : cols[index - SIZE]!)) {
        if ((mask & filled) !== filled || mask & empty) continue
        always &= mask
        ever |= mask
      }
      for (let i = 0; i < SIZE; i++) {
        if (known[at(i)]) continue
        const value = always & (1 << i) ? 1 : ever & (1 << i) ? 0 : 2
        if (value) {
          known[at(i)] = value
          changed = true
        }
      }
    }
  }
  return known.every(Boolean)
}

export function generateNonogram(day: string): Nonogram {
  for (let attempts = 1; ; attempts++) {
    const random = createRandom(`v1:nonogram:${day}:${attempts}`)
    const noise = Array.from({ length: SIZE * SIZE }, () => random() < 0.54)
    const solution = noise.map((value, cell) => {
      const near = DIRS.filter((dir) => inside(cell, dir)).map((dir) => noise[step(cell, dir)]!)
      const share = near.filter(Boolean).length / near.length
      return share > 0.5 ? true : share < 0.3 ? false : value
    })
    const rows = Array.from({ length: SIZE }, (_, i) => clues(line(solution, i, true)))
    const cols = Array.from({ length: SIZE }, (_, i) => clues(line(solution, i, false)))
    const filled = solution.filter(Boolean).length
    if (filled < 42 || filled > 68 || [...rows, ...cols].some((runs) => !runs.length)) continue
    if (solvableByLogic(rows, cols)) return { solution, rows, cols, attempts }
  }
}
