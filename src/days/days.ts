export const ARCHIVE_START = '2026-01-01'

const pad = (value: number) => String(value).padStart(2, '0')

export const toDay = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export function toDate(day: string) {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year, month - 1, date)
}

export const isDay = (text: string) => /^\d{4}-\d{2}-\d{2}$/.test(text) && toDay(toDate(text)) === text

export function shiftDay(day: string, by: number) {
  const date = toDate(day)
  date.setDate(date.getDate() + by)
  return toDay(date)
}

export function shiftMonth(month: string, by: number) {
  const [year, index] = month.split('-').map(Number)
  return toDay(new Date(year, index - 1 + by, 1)).slice(0, 7)
}

export function daysOfMonth(month: string) {
  const first = `${month}-01`
  const offset = (toDate(first).getDay() + 6) % 7
  const days: string[] = []
  for (let day = first; day.startsWith(month); day = shiftDay(day, 1)) days.push(day)
  return { offset, days }
}

export function randomArchiveDay(today: string, current: string, random = Math.random) {
  const span = Math.round((toDate(today).getTime() - toDate(ARCHIVE_START).getTime()) / 86400000)
  if (span < 1) return shiftDay(today, -1)
  const day = shiftDay(ARCHIVE_START, Math.floor(random() * span))
  return day === current ? shiftDay(day, day === ARCHIVE_START ? 1 : -1) : day
}

export const minutesToMidnight = (now: Date) =>
  Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()) / 60000)
