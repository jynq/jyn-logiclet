import { CROSSED, FILLED, type Cell } from '../engine/nonogram'
import { useLanguage } from '../hooks/useLanguage'
import { Button } from './Button'
import { Icon } from './Icon'
import styles from './Actions.module.scss'

type Props = {
  tool: Cell | null
  onTool: (tool: Cell) => void
  onUndo: () => void
  onRestart: () => void
  onHint: () => void
}

export function Actions({ tool, onTool, onUndo, onRestart, onHint }: Props) {
  const { text } = useLanguage()
  const { actions } = text
  return (
    <div className={styles.actions}>
      {tool !== null && (
        <div className={styles.tools} role="group" aria-label={actions.tool}>
          <button
            type="button"
            aria-pressed={tool === FILLED}
            aria-label={actions.fill}
            title={actions.fill}
            onClick={() => onTool(FILLED)}
          >
            <i className={styles.swatch} />
          </button>
          <button
            type="button"
            aria-pressed={tool === CROSSED}
            aria-label={actions.cross}
            title={actions.cross}
            onClick={() => onTool(CROSSED)}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
      <Button icon="undo" onClick={onUndo}>
        {actions.undo}
      </Button>
      <Button icon="restart" onClick={onRestart}>
        {actions.restart}
      </Button>
      <Button icon="hint" onClick={onHint}>
        {actions.hint}
      </Button>
    </div>
  )
}
