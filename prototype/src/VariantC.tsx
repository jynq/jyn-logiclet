import { useEffect, useRef, useState } from 'react'
import { TODAY, capital, clock, format, shift, untilMidnight } from './days'
import { useGame } from './game'
import {
  Actions,
  Board,
  Brand,
  Dialog,
  HelpDialog,
  Icon,
  IconButton,
  ModeSwitch,
  Preferences,
  Result,
  Thumbnail,
  randomDay,
} from './parts'

const DAYS = Array.from({ length: 8 }, (_, i) => shift(TODAY, i - 7))

export function VariantC() {
  const { text, language, day, setDay, daily, game, mode, steps, collected, streak } = useGame()
  const [help, setHelp] = useState(false)
  const [result, setResult] = useState(true)
  const current = useRef<HTMLLIElement>(null)
  const days = DAYS.includes(day) ? DAYS : [day, ...DAYS]
  useEffect(() => {
    current.current?.scrollIntoView({ inline: 'center', block: 'nearest' })
    setResult(true)
  }, [day, mode])
  return (
    <div className="c">
      <header className="bar">
        <Brand />
        <nav>
          <IconButton icon="help" label={text.help} onClick={() => setHelp(true)} />
          <Preferences />
        </nav>
      </header>
      <main>
        <div className="c-top">
          <ModeSwitch />
          <p>
            {text.streak}: {text.streakDays(streak)}
          </p>
        </div>
        <ol className="tape">
          {days.map((item) => (
            <li key={item} ref={item === day ? current : undefined} data-current={item === day || undefined}>
              <h2>
                {capital(
                  format(
                    item,
                    language,
                    item === day
                      ? { weekday: 'long', day: 'numeric', month: 'long' }
                      : { day: 'numeric', month: 'short' },
                  ),
                )}
              </h2>
              {item === day ? (
                <Board />
              ) : (
                <button
                  type="button"
                  onClick={() => setDay(item)}
                  aria-label={format(item, language, { day: 'numeric', month: 'long' })}
                >
                  <Thumbnail day={item} />
                </button>
              )}
            </li>
          ))}
          <li className="locked">
            <h2>{text.tomorrow}</h2>
            <div>{untilMidnight()}</div>
          </li>
        </ol>
        <div className="dock">
          <p>
            {!daily && <span className="badge">{text.training}</span>}
            {game.started
              ? mode === 'maze'
                ? `${text.steps(steps)}, ${text.keys.toLowerCase()} ${collected.length}/3, ${clock(game.seconds)}`
                : clock(game.seconds)
              : text[mode === 'maze' ? 'mazeRule' : 'nonogramRule']}
          </p>
          <div className="dock-row">
            <Actions labels={false} />
            <button type="button" className="button" onClick={() => setDay(randomDay())}>
              <Icon name="shuffle" size={18} />
              {text.random}
            </button>
          </div>
        </div>
      </main>
      <Dialog
        open={game.done && result}
        title={capital(format(day, language, { day: 'numeric', month: 'long' }))}
        onClose={() => setResult(false)}
      >
        <Result />
      </Dialog>
      <HelpDialog open={help} onClose={() => setHelp(false)} />
    </div>
  )
}
