import type { Mode } from '../game/session'
import { useLanguage } from '../hooks/useLanguage'
import { Dialog } from './Dialog'
import { Facts } from './Facts'
import styles from './HelpDialog.module.scss'

type Props = {
  mode: Mode
  seed: string
  rejected: number
  letters: boolean
  onLetters: (letters: boolean) => void
  onClose: () => void
}

export function HelpDialog({ mode, seed, rejected, letters, onLetters, onClose }: Props) {
  const { text } = useLanguage()
  const { help, actions } = text
  return (
    <Dialog title={help.open} onClose={onClose}>
      <div className={styles.rules}>
        <h3>{text.modes[mode]}</h3>
        <p>{text.rules[mode]}</p>
        <p>{mode === 'maze' ? help.swipe : help.crosses}</p>
        {mode === 'maze' && <p>{help.undo}</p>}
        <p>{help.share}</p>
      </div>
      <Facts
        items={[
          [help.move, help.arrows],
          ...(mode === 'nonogram' ? [[help.paint, help.space] as [string, string]] : []),
          [actions.undo, <kbd key="z">Z</kbd>],
          [actions.restart, <kbd key="r">R</kbd>],
          [actions.hint, <kbd key="h">H</kbd>],
        ]}
      />
      <label className={styles.letters}>
        <input type="checkbox" checked={letters} onChange={(event) => onLetters(event.target.checked)} />
        {help.letters}
      </label>
      <section className={styles.seed}>
        <h3>{help.seed}</h3>
        <code>{seed}</code>
        <p>{help.seedAbout}</p>
        <p>
          {help.rejected(rejected)} {help.fairness[mode]}
        </p>
      </section>
    </Dialog>
  )
}
