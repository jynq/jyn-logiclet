import { useGame } from './game'
import { Icon } from './parts'

export type Variant = 'A' | 'B' | 'C'
export const VARIANTS: Variant[] = ['A', 'B', 'C']

export function Switcher({ variant, onChange }: { variant: Variant; onChange: (variant: Variant) => void }) {
  const { text, game, showResult } = useGame()
  const cycle = (by: number) =>
    onChange(VARIANTS[(VARIANTS.indexOf(variant) + by + VARIANTS.length) % VARIANTS.length]!)
  return (
    <div className="switcher">
      <button type="button" aria-label={text.prototype.previous} onClick={() => cycle(-1)}>
        <Icon name="left" size={18} />
      </button>
      <strong>
        {variant} ({text.variants[variant]})
      </strong>
      <button type="button" aria-label={text.prototype.next} onClick={() => cycle(1)}>
        <Icon name="right" size={18} />
      </button>
      <button type="button" className="switcher-state" onClick={() => showResult(!game.done)}>
        {game.done ? text.prototype.game : text.prototype.result}
      </button>
    </div>
  )
}
