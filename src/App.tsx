import { useState } from 'react'
import { version } from '../package.json'
import { Actions } from './components/Actions'
import { ArchiveDialog } from './components/ArchiveDialog'
import { Button } from './components/Button'
import { DirectionPad } from './components/DirectionPad'
import { Header } from './components/Header'
import { HelpDialog } from './components/HelpDialog'
import { MazeBoard } from './components/MazeBoard'
import { NonogramBoard } from './components/NonogramBoard'
import { Result } from './components/Result'
import { streaks } from './days/streak'
import { inside, step } from './engine/grid'
import { CROSSED, EMPTY, FILLED, type Cell } from './engine/nonogram'
import { mazeOf, nonogramOf } from './engine/puzzles'
import { keysFound } from './game/maze-game'
import { dayOf, gamesOf, type Mode } from './game/session'
import { shareText } from './game/share'
import { useKeyboard } from './hooks/useKeyboard'
import { useLanguage } from './hooks/useLanguage'
import { useLetters } from './hooks/useLetters'
import { useSession } from './hooks/useSession'
import { formatDay, formatTime } from './i18n/format'
import styles from './App.module.scss'

const YEAR = new Date().getFullYear()
const MODES: Mode[] = ['nonogram', 'maze']

export function App() {
  const { language, text } = useLanguage()
  const [session, dispatch] = useSession()
  const [letters, setLetters] = useLetters()
  const [dialog, setDialog] = useState<'archive' | 'help' | null>(null)
  const [tool, setTool] = useState<Cell>(FILLED)
  const [cursor, setCursor] = useState<number | null>(null)
  const [played, setPlayed] = useState(false)

  const { mode } = session
  const day = dayOf(session)
  const training = session.training !== null
  const maze = mazeOf(day)
  const nonogram = nonogramOf(day)
  const games = gamesOf(session)
  const game = games[mode]
  const completed = Object.keys(session.days)

  const act = (type: 'undo' | 'restart' | 'hint') => {
    setPlayed(true)
    dispatch({ type: mode, action: { type } })
  }
  const paintCursor = (brush: Cell) => {
    if (cursor === null) return
    setPlayed(true)
    const value = games.nonogram.cells[cursor] === brush ? EMPTY : brush
    dispatch({ type: 'nonogram', action: { type: 'paint', cells: [cursor], value } })
  }
  const controls = { onUndo: () => act('undo'), onRestart: () => act('restart'), onHint: () => act('hint') }

  useKeyboard({
    ...controls,
    letters,
    onMove: (dir) => {
      document.querySelector<HTMLElement>('[data-board]')?.focus({ preventScroll: true })
      setPlayed(true)
      if (mode === 'maze') dispatch({ type: 'maze', action: { type: 'step', dir } })
      else setCursor(cursor === null ? 0 : inside(cursor, dir) ? step(cursor, dir) : cursor)
    },
    ...(mode === 'nonogram' && { onFill: () => paintCursor(FILLED), onCross: () => paintCursor(CROSSED) }),
  })

  const openDay = (next: string) => {
    setPlayed(false)
    setCursor(null)
    dispatch({ type: 'open', day: next })
  }

  const time = formatTime(game.seconds)
  const steps = games.maze.trail.length - 1
  const status =
    mode === 'maze'
      ? text.status.maze(steps, keysFound(maze, games.maze.trail).length, time)
      : text.status.nonogram(time)
  const outcome = mode === 'maze' ? text.result.maze(steps, maze.shortest) : text.result.nonogram(time)
  const standing = training
    ? `${text.training}.`
    : text.result.streak(text.streak(streaks(completed, session.today).current))

  return (
    <div className={styles.page}>
      <Header onArchive={() => setDialog('archive')} onHelp={() => setDialog('help')} />
      <main className={styles.main} data-mode={mode}>
        <div className={styles.title}>
          <h1>{formatDay(language, day, { weekday: 'long', day: 'numeric', month: 'long' })}</h1>
          {training && <p className={styles.training}>{text.training}</p>}
          <div className={styles.modes} role="group" aria-label={text.mode}>
            {MODES.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={item === mode}
                onClick={() => {
                  setPlayed(false)
                  dispatch({ type: 'mode', mode: item })
                }}
              >
                {text.modes[item]}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.paper}>
          {mode === 'maze' ? (
            <MazeBoard
              maze={maze}
              game={games.maze}
              onAction={(action) => {
                setPlayed(true)
                dispatch({ type: 'maze', action })
              }}
            />
          ) : (
            <NonogramBoard
              nonogram={nonogram}
              game={games.nonogram}
              tool={tool}
              cursor={cursor}
              onCursor={setCursor}
              onAction={(action) => {
                setPlayed(true)
                dispatch({ type: 'nonogram', action })
              }}
            />
          )}
        </div>
        {game.done ? (
          <Result
            key={`${day}:${mode}`}
            title={mode === 'maze' && steps === maze.shortest ? text.result.perfect : text.result.solved}
            summary={`${outcome} ${standing}`}
            share={shareText({ language, day, training, maze, game })}
            training={training}
            reveal={played}
            onAgain={() => {
              setPlayed(false)
              dispatch({ type: 'again' })
            }}
          />
        ) : (
          <div className={styles.foot}>
            <p>{game.started ? status : text.rules[mode]}</p>
            <div className={styles.controls}>
              <Actions tool={mode === 'nonogram' ? tool : null} onTool={setTool} {...controls} />
              {mode === 'maze' && (
                <DirectionPad
                  onMove={(dir) => {
                    setPlayed(true)
                    dispatch({ type: 'maze', action: { type: 'step', dir } })
                  }}
                />
              )}
            </div>
          </div>
        )}
        {day !== session.today && (
          <div className={styles.today}>
            <Button icon="calendar" onClick={() => openDay(session.today)}>
              {text.toToday}
            </Button>
          </div>
        )}
      </main>
      <footer className={styles.rights}>
        © {YEAR} Łukasz Filip Jyn. {text.rights} v{version}
      </footer>
      {dialog === 'archive' && (
        <ArchiveDialog
          today={session.today}
          day={day}
          completed={completed}
          onOpen={openDay}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'help' && (
        <HelpDialog
          mode={mode}
          seed={mode === 'maze' ? maze.seed : nonogram.seed}
          rejected={(mode === 'maze' ? maze : nonogram).attempts - 1}
          letters={letters}
          onLetters={setLetters}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  )
}
