import { useState } from 'react'
import { ARCHIVE_START, daysOfMonth, randomArchiveDay, shiftDay, shiftMonth } from '../days/days'
import { streaks } from '../days/streak'
import { useLanguage } from '../hooks/useLanguage'
import { formatDay } from '../i18n/format'
import { Button, IconButton } from './Button'
import { Dialog } from './Dialog'
import { Facts } from './Facts'
import styles from './ArchiveDialog.module.scss'

type Props = {
  today: string
  day: string
  completed: string[]
  onOpen: (day: string) => void
  onClose: () => void
}

export function ArchiveDialog({ today, day, completed, onOpen, onClose }: Props) {
  const { language, text } = useLanguage()
  const [month, setMonth] = useState(day.slice(0, 7))
  const { offset, days } = daysOfMonth(month)
  const { current, longest, played } = streaks(completed, today)
  const open = (next: string) => {
    onOpen(next)
    onClose()
  }
  return (
    <Dialog title={text.archive.open} onClose={onClose}>
      <div className={styles.quick}>
        {day !== today && <Button onClick={() => open(today)}>{text.archive.today}</Button>}
        <Button onClick={() => open(shiftDay(today, -1))}>{text.archive.yesterday}</Button>
        <Button icon="shuffle" onClick={() => open(randomArchiveDay(today, day))}>
          {text.archive.random}
        </Button>
      </div>
      <div>
        <div className={styles.month}>
          <IconButton
            icon="previous"
            label={text.archive.previousMonth}
            disabled={month <= ARCHIVE_START.slice(0, 7)}
            onClick={() => setMonth(shiftMonth(month, -1))}
          />
          <h3 aria-live="polite">{formatDay(language, `${month}-01`, { month: 'long', year: 'numeric' })}</h3>
          <IconButton
            icon="next"
            label={text.archive.nextMonth}
            disabled={month >= today.slice(0, 7)}
            onClick={() => setMonth(shiftMonth(month, 1))}
          />
        </div>
        <div className={styles.days}>
          {text.archive.week.map((name) => (
            <span key={name} aria-hidden>
              {name}
            </span>
          ))}
          {days.map((item, i) => {
            const done = completed.includes(item)
            const name = formatDay(language, item, { day: 'numeric', month: 'long' })
            return (
              <button
                key={item}
                type="button"
                style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
                disabled={item > today}
                aria-label={done ? `${name}, ${text.archive.completed}` : name}
                aria-current={item === today ? 'date' : undefined}
                aria-pressed={item === day}
                data-done={done || undefined}
                onClick={() => open(item)}
              >
                {i + 1}
              </button>
            )
          })}
        </div>
      </div>
      <Facts
        items={[
          [text.archive.streak, text.streak(current)],
          [text.archive.longest, longest],
          [text.archive.played, played],
        ]}
      />
    </Dialog>
  )
}
