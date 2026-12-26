import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { TODAY, SAMPLE, clock, format } from './days'
import {
  E,
  N,
  S,
  SIZE,
  W,
  bestRoute,
  exits,
  generateMaze,
  generateNonogram,
  step,
  type Dir,
  type Maze,
  type Nonogram,
} from './engine'
import { messages, type Language } from './i18n'

export type Mode = 'maze' | 'nonogram'
export type Theme = 'light' | 'dark'

type Game = {
  trail: number[]
  trails: number[][]
  cells: number[]
  history: number[][]
  corrected: boolean[]
  hinted: number[]
  seconds: number
  started: boolean
  done: boolean
  hints: number
  undos: number
}

const mazes = new Map<string, Maze>()
const nonograms = new Map<string, Nonogram>()
export const mazeFor = (day: string) => {
  if (!mazes.has(day)) mazes.set(day, generateMaze(day))
  return mazes.get(day)!
}
export const nonogramFor = (day: string) => {
  if (!nonograms.has(day)) nonograms.set(day, generateNonogram(day))
  return nonograms.get(day)!
}

const fresh = (day: string): Game => ({
  trail: [mazeFor(day).start],
  trails: [],
  cells: new Array(SIZE * SIZE).fill(0),
  history: [],
  corrected: new Array(SIZE).fill(false),
  hinted: [],
  seconds: 0,
  started: false,
  done: false,
  hints: 0,
  undos: 0,
})

const KEY_DIRS: Record<string, Dir> = {
  ArrowUp: N,
  KeyW: N,
  ArrowRight: E,
  KeyD: E,
  ArrowDown: S,
  KeyS: S,
  ArrowLeft: W,
  KeyA: W,
}

function useGameState() {
  const [language, setLanguage] = useState<Language>(navigator.language.startsWith('pl') ? 'pl' : 'en')
  const [theme, setTheme] = useState<Theme>(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
  const [mode, setMode] = useState<Mode>('maze')
  const [day, setDay] = useState(TODAY)
  const [games, setGames] = useState<Record<string, Game>>({})
  const [cursor, setCursor] = useState<number | null>(null)
  const [tool, setTool] = useState<1 | 2>(1)
  const id = `${mode}:${day}`
  const maze = mazeFor(day)
  const nonogram = nonogramFor(day)
  const game = useMemo(() => games[id] ?? fresh(day), [games, id, day])
  const text = messages[language]

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('jyn-theme', theme)
    } catch {}
  }, [theme])

  const update = useCallback(
    (change: (game: Game) => Partial<Game>) =>
      setGames((all) => {
        const current = all[id] ?? fresh(day)
        return { ...all, [id]: { ...current, ...change(current) } }
      }),
    [id, day],
  )

  const walkTo = useCallback(
    (extend: (trail: number[]) => number[]) =>
      update((current) => {
        if (current.done) return {}
        const trail = [...current.trail]
        for (const cell of extend(current.trail)) {
          trail.push(cell)
          if (cell === maze.exit && maze.keys.every((key) => trail.includes(key)))
            return { trail, started: true, done: true, hinted: [] }
        }
        const at = trail[trail.length - 1]!
        return { trail, started: true, hinted: current.hinted.includes(at) ? current.hinted : [] }
      }),
    [update, maze],
  )

  const move = useCallback(
    (dir: Dir) =>
      walkTo((trail) => {
        const at = trail[trail.length - 1]!
        return maze.open[at]! & dir ? [step(at, dir)] : []
      }),
    [walkTo, maze],
  )

  const slide = useCallback(
    (first: Dir) =>
      walkTo((trail) => {
        let at = trail[trail.length - 1]!
        let dir = first
        const path: number[] = []
        while (maze.open[at]! & dir && path.length < SIZE * SIZE) {
          const back = at
          at = step(at, dir)
          path.push(at)
          const onward = exits(maze.open, at).filter((option) => step(at, option) !== back)
          if (onward.length !== 1 || at === maze.exit || maze.keys.includes(at)) break
          dir = onward[0]!
        }
        return path
      }),
    [walkTo, maze],
  )

  const goTo = useCallback(
    (target: number) =>
      walkTo((trail) => {
        const at = trail[trail.length - 1]!
        for (const dir of [N, E, S, W] as Dir[]) {
          const path: number[] = []
          let cell = at
          while (maze.open[cell]! & dir) {
            cell = step(cell, dir)
            path.push(cell)
            if (cell === target) return path
          }
        }
        return []
      }),
    [walkTo, maze],
  )

  const paint = useCallback(
    (targets: number[], value: number, begin: boolean) =>
      update((current) => {
        if (current.done) return {}
        const cells = [...current.cells]
        const corrected = [...current.corrected]
        for (const target of targets) {
          if (cells[target] === 1 && value !== 1) corrected[Math.floor(target / SIZE)] = true
          cells[target] = value
        }
        const done = nonogram.solution.every((filled, i) => filled === (cells[i] === 1))
        return {
          cells,
          corrected,
          done,
          started: true,
          hinted: [],
          history: begin ? [...current.history, current.cells] : current.history,
        }
      }),
    [update, nonogram],
  )

  const undo = useCallback(
    () =>
      update((current) => {
        if (current.done) return {}
        const undos = current.undos + 1
        if (mode === 'nonogram') {
          const cells = current.history[current.history.length - 1]
          return cells ? { cells, history: current.history.slice(0, -1), undos } : {}
        }
        if (current.trail.length > 1) return { trail: current.trail.slice(0, -1), undos, hinted: [] }
        const trail = current.trails[current.trails.length - 1]
        return trail ? { trail, trails: current.trails.slice(0, -1), undos } : {}
      }),
    [update, mode],
  )

  const restart = useCallback(
    () =>
      update((current) => {
        if (current.done && day === TODAY) return {}
        if (current.done) return fresh(day)
        if (mode === 'nonogram')
          return { cells: new Array(SIZE * SIZE).fill(0), history: [...current.history, current.cells], hinted: [] }
        if (current.trail.length < 2) return {}
        return { trail: [maze.start], trails: [...current.trails, current.trail], hinted: [] }
      }),
    [update, mode, maze, day],
  )

  const hint = useCallback(
    () =>
      update((current) => {
        if (current.done) return {}
        const hints = current.hints + 1
        if (mode === 'nonogram') {
          const wrong = nonogram.solution.findIndex((filled, i) =>
            filled ? current.cells[i] !== 1 : current.cells[i] === 1,
          )
          const cells = [...current.cells]
          cells[wrong] = nonogram.solution[wrong] ? 1 : 2
          const done = nonogram.solution.every((filled, i) => filled === (cells[i] === 1))
          return { cells, done, hints, started: true, hinted: [wrong], history: [...current.history, current.cells] }
        }
        const at = current.trail[current.trail.length - 1]!
        const left = maze.keys.filter((key) => !current.trail.includes(key))
        return { hints, started: true, hinted: bestRoute(maze, at, left).route.slice(0, 5) }
      }),
    [update, mode, maze, nonogram],
  )

  const showResult = useCallback(
    (done: boolean) => {
      if (!done) return update(() => fresh(day))
      const at = Math.floor(maze.route.length / 2)
      const detour = [maze.route[at + 1]!, maze.route[at]!]
      update(() => ({
        ...fresh(day),
        started: true,
        done: true,
        seconds: mode === 'maze' ? 102 : 287,
        trail: [...maze.route.slice(0, at + 1), ...detour, ...maze.route.slice(at + 1)],
        cells: nonogram.solution.map((filled) => (filled ? 1 : 0)),
        corrected: Array.from({ length: SIZE }, (_, i) => i === 3 || i === 7),
        undos: 1,
      }))
    },
    [update, day, maze, nonogram, mode],
  )

  const running = game.started && !game.done
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      if (!document.hidden) update((current) => ({ seconds: current.seconds + 1 }))
    }, 1000)
    return () => clearInterval(timer)
  }, [running, update])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || document.querySelector('dialog[open]')) return
      const dir = KEY_DIRS[event.code]
      const focused = event.target instanceof HTMLElement && event.target.closest('button, a')
      if (dir) {
        event.preventDefault()
        if (mode === 'maze') move(dir)
        else
          setCursor((cell) => {
            if (cell === null) return 0
            const edge =
              (dir === N && cell < SIZE) ||
              (dir === S && cell >= SIZE * (SIZE - 1)) ||
              (dir === W && cell % SIZE === 0) ||
              (dir === E && cell % SIZE === SIZE - 1)
            return edge ? cell : step(cell, dir)
          })
      } else if (event.key.toLowerCase() === 'z') undo()
      else if (event.key.toLowerCase() === 'r') restart()
      else if (event.key.toLowerCase() === 'h') hint()
      else if (
        mode === 'nonogram' &&
        cursor !== null &&
        !focused &&
        (event.key === ' ' || event.key.toLowerCase() === 'x')
      ) {
        event.preventDefault()
        const value = event.key === ' ' ? 1 : 2
        paint([cursor], game.cells[cursor] === value ? 0 : value, true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode, move, undo, restart, hint, paint, cursor, game.cells])

  const steps = game.trail.length - 1
  const collected = maze.keys.filter((key) => game.trail.includes(key))
  const daily = day === TODAY
  const streak = SAMPLE.streak + (daily && game.done ? 1 : 0)

  const legs = useMemo(() => {
    const marks: string[] = []
    const left = [...maze.keys]
    let from = 0
    game.trail.forEach((cell, i) => {
      const key = left.indexOf(cell)
      const finish = i === game.trail.length - 1 && game.done
      if (key === -1 && !finish) return
      if (key !== -1) left.splice(key, 1)
      const shortest = bestRoute({ open: maze.open, exit: cell }, game.trail[from]!, []).par
      const extra = i - from - shortest
      marks.push(extra === 0 ? '🟩' : extra <= 4 ? '🟨' : '🟥')
      from = i
    })
    return marks
  }, [game.trail, game.done, maze])

  const share = [
    `Logiclet ${format(day, language, { day: 'numeric', month: 'numeric', year: 'numeric' })}, ${text[mode].toLowerCase()}`,
    mode === 'maze'
      ? legs.map((mark, i) => (i < 3 ? '🔑' : '🚪') + mark).join(' ')
      : game.corrected.map((wrong, i) => (wrong ? '🟨' : '🟦') + (i === 4 ? '\n' : '')).join(''),
    [mode === 'maze' && `${steps}/${maze.par}`, clock(game.seconds), game.hints ? text.hints(game.hints) : text.noHints]
      .filter(Boolean)
      .join(', '),
    'logiclet.jyn.com.pl',
  ].join('\n')

  return {
    language,
    setLanguage,
    theme,
    setTheme,
    text,
    mode,
    setMode,
    day,
    setDay,
    daily,
    maze,
    nonogram,
    game,
    steps,
    collected,
    streak,
    share,
    cursor,
    setCursor,
    tool,
    setTool,
    move,
    slide,
    goTo,
    paint,
    undo,
    restart,
    hint,
    showResult,
  }
}

const GameContext = createContext<ReturnType<typeof useGameState> | null>(null)
export const GameProvider = ({ children }: { children: ReactNode }) => (
  <GameContext value={useGameState()}>{children}</GameContext>
)
export const useGame = () => useContext(GameContext)!
