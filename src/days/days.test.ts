import { describe, expect, it } from 'vitest'
import { ARCHIVE_START, daysOfMonth, isDay, minutesToMidnight, randomArchiveDay, shiftDay, shiftMonth } from './days'
import { streaks } from './streak'

describe('days', () => {
  it('crosses years, leap days and clock changes', () => {
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01')
    expect(shiftDay('2028-02-28', 1)).toBe('2028-02-29')
    expect(shiftDay('2027-03-28', 1)).toBe('2027-03-29')
    expect(shiftDay('2027-10-31', 1)).toBe('2027-11-01')
    expect(shiftMonth('2027-01', -1)).toBe('2026-12')
  })

  it('recognises real dates only', () => {
    expect(isDay('2026-12-26')).toBe(true)
    expect(isDay('2026-02-30')).toBe(false)
    expect(isDay('26.12.2026')).toBe(false)
  })

  it('starts weeks on Monday', () => {
    const { offset, days } = daysOfMonth('2026-12')
    expect(offset).toBe(1)
    expect(days).toHaveLength(31)
  })

  it('draws archive days between the start and yesterday, never the current one', () => {
    expect(randomArchiveDay('2026-12-26', '', () => 0)).toBe(ARCHIVE_START)
    expect(randomArchiveDay('2026-12-26', '', () => 0.9999)).toBe('2026-12-25')
    expect(randomArchiveDay('2026-12-26', ARCHIVE_START, () => 0)).not.toBe(ARCHIVE_START)
  })

  it('counts minutes to midnight', () => {
    expect(minutesToMidnight(new Date(2026, 11, 26, 23, 59, 30))).toBe(1)
  })
})

describe('streaks', () => {
  const days = ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-24', '2026-12-25']

  it('holds until the end of the day and breaks after a gap', () => {
    expect(streaks(days, '2026-12-25').current).toBe(2)
    expect(streaks(days, '2026-12-26').current).toBe(2)
    expect(streaks(days, '2026-12-27').current).toBe(0)
  })

  it('finds the longest run', () => {
    expect(streaks(days, '2026-12-26')).toEqual({ current: 2, longest: 3, played: 5 })
    expect(streaks([], '2026-12-26')).toEqual({ current: 0, longest: 0, played: 0 })
  })
})
