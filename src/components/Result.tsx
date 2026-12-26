import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { Button } from './Button'
import { NextPuzzle } from './NextPuzzle'
import styles from './Result.module.scss'

type Props = {
  title: string
  summary: string
  share: string
  training: boolean
  reveal: boolean
  onAgain: () => void
}

type CopyState = 'idle' | 'copied' | 'failed'
const COPIED_MS = 1800

export function Result({ title, summary, share, training, reveal, onAgain }: Props) {
  const { text } = useLanguage()
  const [copy, setCopy] = useState<CopyState>('idle')
  const section = useRef<HTMLElement>(null)

  useEffect(() => {
    if (reveal) section.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [reveal])

  useEffect(() => {
    if (copy !== 'copied') return
    const timer = setTimeout(() => setCopy('idle'), COPIED_MS)
    return () => clearTimeout(timer)
  }, [copy])

  const onCopy = () =>
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(share))
      .then(() => setCopy('copied'))
      .catch(() => setCopy('failed'))

  return (
    <section className={styles.result} ref={section}>
      <div role="status">
        <h2>{title}</h2>
        <p>{summary}</p>
      </div>
      <pre>{share}</pre>
      <div className={styles.buttons}>
        <Button primary icon="copy" onClick={onCopy}>
          {copy === 'copied' ? text.result.copied : text.result.copy}
        </Button>
        {training && (
          <Button icon="restart" onClick={onAgain}>
            {text.result.again}
          </Button>
        )}
      </div>
      {copy === 'failed' && <p role="alert">{text.result.failed}</p>}
      {!training && <NextPuzzle />}
    </section>
  )
}
