import type { Language } from './i18n'

const pad = (value: number) => String(value).padStart(2, '0')
export const toDay = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
export const toDate = (day: string) => {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year!, month! - 1, date!)
}
export const shift = (day: string, by: number) => {
  const date = toDate(day)
  date.setDate(date.getDate() + by)
  return toDay(date)
}
export const TODAY = toDay(new Date())
export const format = (day: string, language: Language, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(language === 'pl' ? 'pl-PL' : 'en-GB', options).format(toDate(day))
export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${pad(seconds % 60)}`
export function untilMidnight() {
  const now = new Date()
  const minutes = Math.ceil((toDate(shift(toDay(now), 1)).getTime() - now.getTime()) / 60000)
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`
}
export const SAMPLE = { streak: 5, longest: 12, played: 34 }
export const wasPlayed = (day: string) => {
  const ago = Math.round((toDate(TODAY).getTime() - toDate(day).getTime()) / 86400000)
  return ago > 0 && (ago <= SAMPLE.streak || (ago > 6 && ago % 4 !== 0))
}
