import { afterEach, describe, expect, it, vi } from 'vitest'
import { EMPTY_SAVE, SAVE_KEY, parseSave, readSave, writeSave, type Save } from './save'

const maze = { route: 'NES', seconds: 10, hints: 0, undos: 0 }
const nonogram = { correctedRows: [1], seconds: 10, hints: 0, undos: 0 }

afterEach(() => vi.restoreAllMocks())

describe('save', () => {
  it.each([null, '', '{', '[]', '{"version":2}', '"text"'])('starts empty from %j', (text) => {
    expect(parseSave(text)).toEqual(EMPTY_SAVE)
  })

  it('drops only damaged entries', () => {
    const days = { '2026-12-26': { maze, nonogram: { seconds: -1 } }, '2026-13-40': { maze }, '2026-12-25': 5 }
    const unfinished = { day: '2026-12-26', nonogram: { ...nonogram, cells: '012' } }
    expect(parseSave(JSON.stringify({ version: 1, days, unfinished }))).toEqual({
      version: 1,
      days: { '2026-12-26': { maze } },
      unfinished: { day: '2026-12-26' },
    })
  })

  it('keeps results saved by another tab', () => {
    const save = (days: Save['days']): Save => ({ version: 1, days, unfinished: null })
    writeSave(save({ '2026-12-26': { maze } }))
    writeSave(save({ '2026-12-26': { nonogram }, '2026-12-25': { maze } }))
    expect(readSave().days).toEqual({ '2026-12-26': { maze, nonogram }, '2026-12-25': { maze } })
    expect(localStorage.getItem(SAVE_KEY)).toContain('"version":1')
  })

  it('works with blocked storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(readSave()).toEqual(EMPTY_SAVE)
    expect(() => writeSave(EMPTY_SAVE)).not.toThrow()
  })
})
