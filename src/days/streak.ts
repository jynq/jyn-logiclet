import { shiftDay } from './days'

export function streaks(completed: Iterable<string>, today: string) {
  const days = new Set(completed)
  let current = 0
  for (let day = days.has(today) ? today : shiftDay(today, -1); days.has(day); day = shiftDay(day, -1)) current++

  let longest = 0
  for (const day of days) {
    if (days.has(shiftDay(day, -1))) continue
    let length = 0
    for (let next = day; days.has(next); next = shiftDay(next, 1)) length++
    longest = Math.max(longest, length)
  }
  return { current, longest, played: days.size }
}
