import { mazeOf, nonogramOf } from '../engine/puzzles'
import type { Cell } from '../engine/nonogram'
import type { Save, Unfinished } from '../storage/save'
import { newMazeGame, playMaze, type MazeAction, type MazeGame } from './maze-game'
import { newNonogramGame, playNonogram, type NonogramAction, type NonogramGame } from './nonogram-game'
import {
  decodeRoute,
  encodeRoute,
  finishedMaze,
  finishedNonogram,
  mazeResult,
  nonogramResult,
  type DayResults,
} from './result'

export type Mode = 'maze' | 'nonogram'
export type Games = { maze: MazeGame; nonogram: NonogramGame }
export type Session = {
  today: string
  mode: Mode
  dailyDay: string
  daily: Games
  training: { day: string; games: Games } | null
  days: Record<string, DayResults>
}

export type SessionAction =
  | { type: 'maze'; action: MazeAction }
  | { type: 'nonogram'; action: NonogramAction }
  | { type: 'tick' }
  | { type: 'mode'; mode: Mode }
  | { type: 'open'; day: string }
  | { type: 'again' }
  | { type: 'date'; today: string; returning: boolean }

const newGames = (day: string): Games => ({ maze: newMazeGame(mazeOf(day)), nonogram: newNonogramGame() })

function loadDaily(day: string, results: DayResults = {}, draft: Unfinished | null = null): Games {
  const games = newGames(day)
  const maze = mazeOf(day)
  const saved = draft?.day === day ? draft : null
  if (saved?.maze) {
    const { route, ...counts } = saved.maze
    const trail = decodeRoute(maze, route)
    if (trail) games.maze = { ...games.maze, ...counts, trail, started: true }
  }
  if (saved?.nonogram) {
    const { cells, ...rest } = saved.nonogram
    games.nonogram = {
      ...games.nonogram,
      ...rest,
      cells: [...cells].map((value) => Number(value) as Cell),
      started: true,
    }
  }
  if (results.maze) games.maze = finishedMaze(maze, results.maze) ?? games.maze
  if (results.nonogram) games.nonogram = finishedNonogram(nonogramOf(day), results.nonogram)
  return games
}

export const openSession = (save: Save, today: string): Session => ({
  today,
  mode: 'nonogram',
  dailyDay: today,
  daily: loadDaily(today, save.days[today], save.unfinished),
  training: null,
  days: save.days,
})

export const dayOf = (session: Session) => session.training?.day ?? session.dailyDay
export const gamesOf = (session: Session) => session.training?.games ?? session.daily
export const gameOf = (session: Session) => gamesOf(session)[session.mode]

function record(session: Session): Session {
  const { dailyDay, daily, days } = session
  const known = days[dailyDay] ?? {}
  const maze = known.maze ?? (daily.maze.done ? mazeResult(daily.maze) : undefined)
  const nonogram = known.nonogram ?? (daily.nonogram.done ? nonogramResult(daily.nonogram) : undefined)
  if (maze === known.maze && nonogram === known.nonogram) return session
  return { ...session, days: { ...days, [dailyDay]: { ...(maze && { maze }), ...(nonogram && { nonogram }) } } }
}

function withGames(session: Session, change: Partial<Games>): Session {
  const games = { ...gamesOf(session), ...change }
  if (session.training) return { ...session, training: { ...session.training, games } }
  return record({ ...session, daily: games })
}

const startDay = (session: Session): Session => ({
  ...session,
  dailyDay: session.today,
  daily: loadDaily(session.today, session.days[session.today]),
  training: null,
})

export function playSession(session: Session, action: SessionAction): Session {
  const day = dayOf(session)
  const games = gamesOf(session)
  switch (action.type) {
    case 'maze':
      return withGames(session, { maze: playMaze(mazeOf(day), games.maze, action.action) })
    case 'nonogram':
      return withGames(session, { nonogram: playNonogram(nonogramOf(day), games.nonogram, action.action) })
    case 'tick': {
      const game = gameOf(session)
      if (!game.started || game.done) return session
      return withGames(session, { [session.mode]: { ...game, seconds: game.seconds + 1 } })
    }
    case 'mode':
      return { ...session, mode: action.mode }
    case 'open':
      if (action.day === session.today)
        return session.dailyDay === session.today ? { ...session, training: null } : startDay(session)
      if (action.day > session.today || action.day === day) return session
      return { ...session, training: { day: action.day, games: newGames(action.day) } }
    case 'again':
      return session.training ? withGames(session, { [session.mode]: newGames(day)[session.mode] }) : session
    case 'date': {
      if (action.today === session.today && session.dailyDay === session.today) return session
      const next = { ...session, today: action.today }
      const game = session.daily[session.mode]
      const free = !game.started || (game.done && action.returning)
      return free && !session.training ? startDay(next) : next
    }
  }
}

function unfinishedOf({ dailyDay, daily }: Session): Unfinished | null {
  const { maze, nonogram } = daily
  const keep = (game: MazeGame | NonogramGame) => game.started && !game.done
  if (!keep(maze) && !keep(nonogram)) return null
  const counts = ({ seconds, hints, undos }: MazeGame | NonogramGame) => ({ seconds, hints, undos })
  return {
    day: dailyDay,
    ...(keep(maze) && { maze: { ...counts(maze), route: encodeRoute(maze.trail) } }),
    ...(keep(nonogram) && {
      nonogram: { ...counts(nonogram), cells: nonogram.cells.join(''), correctedRows: nonogram.correctedRows },
    }),
  }
}

export const toSave = (session: Session): Save => ({
  version: 1,
  days: session.days,
  unfinished: unfinishedOf(session),
})
