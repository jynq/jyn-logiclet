import { useState } from 'react'
import { capital, clock, format } from './days'
import { useGame } from './game'
import {
  Actions,
  Board,
  Brand,
  Calendar,
  Dialog,
  HelpDialog,
  IconButton,
  ModeSwitch,
  Preferences,
  QuickDays,
  Result,
  Stats,
} from './parts'

export function VariantA() {
  const { text, language, day, daily, game, mode, steps, collected } = useGame()
  const [dialog, setDialog] = useState<'archive' | 'help' | null>(null)
  const close = () => setDialog(null)
  return (
    <div className="a">
      <header className="bar">
        <Brand />
        <nav>
          <IconButton icon="calendar" label={text.archiveAndStreak} onClick={() => setDialog('archive')} />
          <IconButton icon="help" label={text.help} onClick={() => setDialog('help')} />
          <Preferences />
        </nav>
      </header>
      <main data-mode={mode}>
        <div className="a-title">
          <h1>{capital(format(day, language, { weekday: 'long', day: 'numeric', month: 'long' }))}</h1>
          {!daily && <p className="badge">{text.training}</p>}
          <ModeSwitch className="tabs" />
        </div>
        <div className="a-paper">
          <Board />
        </div>
        {game.done ? (
          <Result />
        ) : (
          <div className="a-foot">
            <p>
              {game.started
                ? mode === 'maze'
                  ? `${text.steps(steps)}, ${text.keys.toLowerCase()} ${collected.length}/3, ${clock(game.seconds)}`
                  : clock(game.seconds)
                : text[mode === 'maze' ? 'mazeRule' : 'nonogramRule']}
            </p>
            <Actions />
          </div>
        )}
      </main>
      <Dialog open={dialog === 'archive'} title={text.archiveAndStreak} onClose={close}>
        <QuickDays onPick={close} />
        <Calendar onPick={close} />
        <Stats />
      </Dialog>
      <HelpDialog open={dialog === 'help'} onClose={close} />
    </div>
  )
}
