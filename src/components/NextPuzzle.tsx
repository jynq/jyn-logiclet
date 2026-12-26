import { useEffect, useState } from 'react'
import { minutesToMidnight } from '../days/days'
import { useLanguage } from '../hooks/useLanguage'
import { formatWait } from '../i18n/format'
import styles from './Result.module.scss'

const REFRESH_MS = 10_000
const wait = () => minutesToMidnight(new Date())

export function NextPuzzle() {
  const { text } = useLanguage()
  const [minutes, setMinutes] = useState(wait)
  useEffect(() => {
    const timer = setInterval(() => setMinutes(wait()), REFRESH_MS)
    return () => clearInterval(timer)
  }, [])
  return <p className={styles.next}>{text.result.next(formatWait(minutes))}</p>
}
