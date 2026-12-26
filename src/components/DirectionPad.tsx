import { E, N, S, W, type Dir } from '../engine/grid'
import { useLanguage } from '../hooks/useLanguage'
import { Icon, type IconName } from './Icon'
import styles from './DirectionPad.module.scss'

const DIRECTIONS: { dir: Dir; name: 'up' | 'left' | 'down' | 'right'; icon: IconName }[] = [
  { dir: N, name: 'up', icon: 'up' },
  { dir: W, name: 'left', icon: 'left' },
  { dir: S, name: 'down', icon: 'down' },
  { dir: E, name: 'right', icon: 'right' },
]

export function DirectionPad({ onMove }: { onMove: (dir: Dir) => void }) {
  const { text } = useLanguage()
  return (
    <div className={styles.pad} role="group" aria-label={text.help.move}>
      {DIRECTIONS.map(({ dir, name, icon }) => (
        <button
          key={name}
          type="button"
          className={styles[name]}
          aria-label={text.actions[name]}
          onClick={() => onMove(dir)}
        >
          <Icon name={icon} size={24} />
        </button>
      ))}
    </div>
  )
}
