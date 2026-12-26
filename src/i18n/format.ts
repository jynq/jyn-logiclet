import { toDate } from '../days/days.ts'

export type Forms = { one: string; few?: string; many?: string; other: string }

const LOCALES = { pl: 'pl-PL', en: 'en-GB' }
type Code = keyof typeof LOCALES

export function plural(code: Code, count: number, forms: Forms) {
  const form = new Intl.PluralRules(LOCALES[code]).select(count) as keyof Forms
  return `${count} ${forms[form] ?? forms.other}`
}

export function formatDay(code: Code, day: string, options: Intl.DateTimeFormatOptions) {
  const text = new Intl.DateTimeFormat(LOCALES[code], options).format(toDate(day))
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export const formatWait = (minutes: number) => `${Math.floor(minutes / 60)} h ${minutes % 60} min`
