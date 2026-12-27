import { describe, expect, it } from 'vitest'
import { DIRS, step } from '../engine/grid'
import { bestRoute } from '../engine/maze'
import { mazeOf } from '../engine/puzzles'
import { EMPTY_SAVE, parseSave, type Save } from '../storage/save'
import { dayOf, gameOf, openSession as open, playSession, toSave, type Session } from './session'

const TODAY = '2026-12-31'
const TOMORROW = '2027-01-01'

const openSession = (save: Save, today: string) => playSession(open(save, today), { type: 'mode', mode: 'maze' })

function walk(session: Session, limit = Infinity) {
  const maze = mazeOf(dayOf(session))
  const { path } = bestRoute(maze.open, maze.start, maze.keys, maze.exit)
  return path.slice(1, limit).reduce((state, cell, i) => {
    const dir = DIRS.find((option) => step(path[i], option) === cell)!
    return playSession(state, { type: 'maze', action: { type: 'step', dir } })
  }, session)
}
const reload = (session: Session, today: string) => openSession(parseSave(JSON.stringify(toSave(session))), today)
const midnight = (session: Session, returning = false) =>
  playSession(session, { type: 'date', today: TOMORROW, returning })

describe('session', () => {
  it('starts with the nonogram', () => {
    expect(open(EMPTY_SAVE, TODAY).mode).toBe('nonogram')
  })

  it('records the daily result and restores it after a reload', () => {
    const session = walk(openSession(EMPTY_SAVE, TODAY))
    expect(session.days[TODAY].maze?.route).toHaveLength(mazeOf(TODAY).shortest)
    expect(gameOf(reload(session, TODAY)).done).toBe(true)
  })

  it('never records training', () => {
    const session = walk(playSession(openSession(EMPTY_SAVE, TODAY), { type: 'open', day: '2026-12-30' }))
    expect(gameOf(session).done).toBe(true)
    expect(session.days).toEqual({})
    expect(gameOf(playSession(session, { type: 'again' })).started).toBe(false)
  })

  it('keeps the unfinished daily board while visiting the archive and after a reload', () => {
    const started = playSession(walk(openSession(EMPTY_SAVE, TODAY), 8), { type: 'tick' })
    const archive = playSession(started, { type: 'open', day: '2026-12-01' })
    const back = playSession(archive, { type: 'open', day: TODAY })
    expect(gameOf(back)).toEqual(gameOf(started))
    expect(gameOf(reload(started, TODAY))).toMatchObject({ seconds: 1, started: true, trail: { length: 8 } })
  })

  it('counts a board started before midnight for its own day', () => {
    const session = walk(midnight(walk(openSession(EMPTY_SAVE, TODAY), 1)))
    expect(dayOf(session)).toBe(TOMORROW)
    const started = midnight(walk(openSession(EMPTY_SAVE, TODAY), 2))
    expect(dayOf(started)).toBe(TODAY)
    const maze = mazeOf(TODAY)
    const { path } = bestRoute(maze.open, maze.start, maze.keys, maze.exit)
    const finished = path.slice(2).reduce((state, cell, i) => {
      const dir = DIRS.find((option) => step(path[i + 1], option) === cell)!
      return playSession(state, { type: 'maze', action: { type: 'step', dir } })
    }, started)
    expect(Object.keys(finished.days)).toEqual([TODAY])
    expect(dayOf(playSession(finished, { type: 'open', day: TOMORROW }))).toBe(TOMORROW)
  })

  it('moves a finished board to the new day only when the player comes back', () => {
    const finished = walk(openSession(EMPTY_SAVE, TODAY))
    expect(dayOf(midnight(finished))).toBe(TODAY)
    expect(dayOf(midnight(finished, true))).toBe(TOMORROW)
  })

  it('does not resume yesterday as a daily board', () => {
    const session = reload(walk(openSession(EMPTY_SAVE, TODAY), 8), TOMORROW)
    expect(dayOf(session)).toBe(TOMORROW)
    expect(gameOf(session).started).toBe(false)
  })

  it('refuses future days', () => {
    const session = openSession(EMPTY_SAVE, TODAY)
    expect(playSession(session, { type: 'open', day: TOMORROW })).toBe(session)
  })
})
