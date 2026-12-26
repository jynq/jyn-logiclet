import { isDay } from '../days/days'
import { CELLS, SIZE } from '../engine/grid'
import type { DayResults } from '../game/result'

export type SavedMaze = { route: string; seconds: number; hints: number; undos: number }
export type SavedNonogram = { cells: string; seconds: number; hints: number; undos: number; correctedRows: number[] }
export type Unfinished = { day: string; maze?: SavedMaze; nonogram?: SavedNonogram }
export type Save = { version: 1; days: Record<string, DayResults>; unfinished: Unfinished | null }

export const SAVE_KEY = 'logiclet'
export const EMPTY_SAVE: Save = { version: 1, days: {}, unfinished: null }

type Fields = Record<string, unknown>
const isFields = (value: unknown): value is Fields => typeof value === 'object' && value !== null
const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0
const hasCounts = (value: Fields) => [value.seconds, value.hints, value.undos].every(isCount)
const isMaze = (value: unknown): value is SavedMaze =>
  isFields(value) && hasCounts(value) && typeof value.route === 'string' && /^[NESW]*$/.test(value.route)
const isCorrected = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every((row) => isCount(row) && row < SIZE)
const isResult = (value: unknown): value is DayResults['nonogram'] =>
  isFields(value) && hasCounts(value) && isCorrected(value.correctedRows)
const isNonogram = (value: unknown): value is SavedNonogram =>
  isResult(value) && new RegExp(`^[012]{${CELLS}}$`).test(String((value as Fields).cells))

function parseDay(value: unknown): DayResults {
  if (!isFields(value)) return {}
  return {
    ...(isMaze(value.maze) && { maze: value.maze }),
    ...(isResult(value.nonogram) && { nonogram: value.nonogram }),
  }
}

export function parseSave(text: string | null): Save {
  let data: unknown
  try {
    data = JSON.parse(text ?? '')
  } catch {
    return EMPTY_SAVE
  }
  if (!isFields(data) || data.version !== 1) return EMPTY_SAVE
  const days = Object.fromEntries(
    Object.entries(isFields(data.days) ? data.days : {})
      .filter(([day]) => isDay(day))
      .map(([day, value]) => [day, parseDay(value)] as const)
      .filter(([, results]) => results.maze || results.nonogram),
  )
  const draft = data.unfinished
  const unfinished =
    isFields(draft) && typeof draft.day === 'string' && isDay(draft.day)
      ? {
          day: draft.day,
          ...(isMaze(draft.maze) && { maze: draft.maze }),
          ...(isNonogram(draft.nonogram) && { nonogram: draft.nonogram }),
        }
      : null
  return { version: 1, days, unfinished }
}

export function readSave() {
  try {
    return parseSave(localStorage.getItem(SAVE_KEY))
  } catch {
    return EMPTY_SAVE
  }
}

function mergeDays(stored: Save['days'], current: Save['days']) {
  const merged = { ...stored }
  for (const [day, results] of Object.entries(current)) merged[day] = { ...results, ...stored[day] }
  return merged
}

export function writeSave(save: Save) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...save, days: mergeDays(readSave().days, save.days) }))
  } catch {}
}
