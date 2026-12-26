import { capital, clock, format } from './days'
import { E, N, S, W } from './engine'
import { useGame } from './game'
import {
  Actions,
  Board,
  Brand,
  Calendar,
  Icon,
  ModeSwitch,
  Preferences,
  QuickDays,
  Result,
  Shortcuts,
  Stats,
} from './parts'

export function VariantB() {
  const { text, language, day, daily, game, mode, steps, collected, move } = useGame()
  const pad = [
    { icon: 'up', dir: N, label: text.up },
    { icon: 'left', dir: W, label: text.left },
    { icon: 'down', dir: S, label: text.down },
    { icon: 'right', dir: E, label: text.right },
  ] as const
  return (
    <div className="b">
      <section className="b-stage">
        <Board />
        <div className="b-controls">
          <Actions labels={false} />
          {mode === 'maze' && !game.done && (
            <div className="pad">
              {pad.map((item) => (
                <button
                  key={item.icon}
                  type="button"
                  className={item.icon}
                  aria-label={item.label}
                  onClick={() => move(item.dir)}
                >
                  <Icon name={item.icon} size={24} />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
      <aside>
        <header>
          <Brand />
          <nav>
            <Preferences />
          </nav>
        </header>
        <div className="b-today">
          <h1>{capital(format(day, language, { weekday: 'long', day: 'numeric', month: 'long' }))}</h1>
          {!daily && <p className="badge">{text.training}</p>}
          <ModeSwitch />
        </div>
        {game.done ? (
          <Result />
        ) : (
          <dl className="readout">
            {mode === 'maze' && (
              <>
                <div>
                  <dt>{text.stepsLabel}</dt>
                  <dd>{steps}</dd>
                </div>
                <div>
                  <dt>{text.keys}</dt>
                  <dd>{collected.length}/3</dd>
                </div>
              </>
            )}
            {mode === 'nonogram' && (
              <div>
                <dt>{text.filled}</dt>
                <dd>{game.cells.filter((cell) => cell === 1).length}</dd>
              </div>
            )}
            <div>
              <dt>{text.time}</dt>
              <dd>{clock(game.seconds)}</dd>
            </div>
          </dl>
        )}
        <Calendar />
        <QuickDays />
        <Stats />
        <Shortcuts />
      </aside>
    </div>
  )
}
