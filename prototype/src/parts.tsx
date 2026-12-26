import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { SAMPLE, TODAY, capital, clock, format, shift, toDate, untilMidnight, wasPlayed } from './days'
import { E, N, S, SIZE, W, clues, type Dir, type Maze } from './engine'
import { mazeFor, nonogramFor, useGame, type Mode } from './game'

const PATHS = {
  sun: 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z',
  moon: 'M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z',
  undo: 'M9 5 4 10l5 5M4 10h10a5.5 5.5 0 0 1 0 11h-3',
  restart: 'M4 4v6h6M4.6 10A8 8 0 1 1 4 14',
  hint: 'M9 18h6M10 21.5h4M8.5 15C6.5 13.7 5.500 11.900 5.500 9.500a6.500 6.500 0 0 1 13 0c0 2.400-1 4.200-3 5.500Z',
  calendar: 'M4 6h16v14H4zM4 10.500h16M8 3v4M16 3v4',
  help: 'M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 17.500v.1M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19Z',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  close: 'M5 5l14 14M19 5 5 19',
  shuffle: 'M3 7h4l10 10h4M18 14l3 3-3 3M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3',
  up: 'M12 19V5M6 11l6-6 6 6',
  right: 'M5 12h14M13 6l6 6-6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  left: 'M19 12H5M11 6l-6 6 6 6',
}

export const Icon = ({ name, size = 20 }: { name: keyof typeof PATHS; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className="icon" aria-hidden>
    <path d={PATHS[name]} />
  </svg>
)

export function Brand() {
  const { text } = useGame()
  return (
    <div className="brands">
      <a className="jyn" href={text.homeUrl} aria-label={text.home}>
        <span>&lt;</span>JYN<span>/&gt;</span>
      </a>
      <span className="app-name">
        <Logo />
        Logiclet
      </span>
    </div>
  )
}

export const Logo = () => (
  <svg viewBox="0 0 19 24" width="19" height="24" aria-hidden className="logo">
    {[0, 5, 10, 15, 20].map((y) => (
      <rect key={y} x="0" y={y} width="4" height="4" />
    ))}
    <rect x="5" y="20" width="4" height="4" />
    <rect x="10" y="20" width="4" height="4" />
    <rect x="15" y="20" width="4" height="4" className="logo-goal" />
  </svg>
)

export function Preferences() {
  const { language, setLanguage, theme, setTheme, text } = useGame()
  const label = theme === 'dark' ? text.toLight : text.toDark
  return (
    <>
      <div className="languages" role="group" aria-label={text.language}>
        {(['pl', 'en'] as const).map((code) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={code === language}
            onClick={() => setLanguage(code)}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>
      <IconButton
        icon={theme === 'dark' ? 'sun' : 'moon'}
        label={label}
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      />
    </>
  )
}

export const IconButton = (props: {
  icon: keyof typeof PATHS
  label: string
  onClick: () => void
  pressed?: boolean
}) => (
  <button
    type="button"
    className="icon-button"
    aria-label={props.label}
    title={props.label}
    aria-pressed={props.pressed}
    onClick={props.onClick}
  >
    <Icon name={props.icon} />
  </button>
)

export function Dialog(props: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const { text } = useGame()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (props.open) ref.current?.showModal()
    else ref.current?.close()
  }, [props.open])
  return (
    <dialog ref={ref} onClose={props.onClose} onClick={(event) => event.target === ref.current && props.onClose()}>
      {props.open && (
        <div className="dialog">
          <header>
            <h2>{props.title}</h2>
            <IconButton icon="close" label={text.close} onClick={props.onClose} />
          </header>
          {props.children}
        </div>
      )}
    </dialog>
  )
}

export function HelpDialog(props: { open: boolean; onClose: () => void }) {
  const { text } = useGame()
  return (
    <Dialog title={text.help} {...props}>
      <h3>{text.maze}</h3>
      <p>{text.mazeRule}</p>
      <p>{text.helpSwipe}</p>
      <h3>{text.nonogram}</h3>
      <p>{text.nonogramRule}</p>
      <Shortcuts />
      <p className="muted">{text.helpShare}</p>
    </Dialog>
  )
}

export function Shortcuts() {
  const { text } = useGame()
  return (
    <dl className="shortcuts">
      <div>
        <dt>{text.helpMove}</dt>
        <dd>{text.arrows}</dd>
      </div>
      <div>
        <dt>{text.helpPaint}</dt>
        <dd>{text.space}</dd>
      </div>
      <div>
        <dt>{text.undo}</dt>
        <dd>
          <kbd>Z</kbd>
        </dd>
      </div>
      <div>
        <dt>{text.restart}</dt>
        <dd>
          <kbd>R</kbd>
        </dd>
      </div>
      <div>
        <dt>{text.hint}</dt>
        <dd>
          <kbd>H</kbd>
        </dd>
      </div>
    </dl>
  )
}

export function Calendar({ onPick }: { onPick?: () => void }) {
  const { day, setDay, language, text } = useGame()
  const first = `${TODAY.slice(0, 8)}01`
  const offset = (toDate(first).getDay() + 6) % 7
  const count = new Date(toDate(first).getFullYear(), toDate(first).getMonth() + 1, 0).getDate()
  return (
    <div className="calendar">
      <p className="calendar-title">{capital(format(first, language, { month: 'long', year: 'numeric' }))}</p>
      <div className="calendar-grid">
        {text.week.map((name) => (
          <span key={name} aria-hidden>
            {name}
          </span>
        ))}
        {Array.from({ length: count }, (_, i) => shift(first, i)).map((item, i) => (
          <button
            key={item}
            type="button"
            style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
            disabled={item > TODAY}
            aria-label={
              format(item, language, { day: 'numeric', month: 'long' }) + (wasPlayed(item) ? `, ${text.solved}` : '')
            }
            aria-current={item === TODAY ? 'date' : undefined}
            aria-pressed={item === day}
            data-played={wasPlayed(item) || undefined}
            onClick={() => {
              setDay(item)
              onPick?.()
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  )
}

export const randomDay = () => shift(TODAY, -Math.ceil(Math.random() * 360))

export function QuickDays({ onPick }: { onPick?: () => void }) {
  const { setDay, text, day } = useGame()
  const pick = (target: string) => {
    setDay(target)
    onPick?.()
  }
  return (
    <div className="quick">
      {day !== TODAY && (
        <button type="button" className="button" onClick={() => pick(TODAY)}>
          {text.today}
        </button>
      )}
      <button type="button" className="button" onClick={() => pick(shift(TODAY, -1))}>
        {text.yesterday}
      </button>
      <button type="button" className="button" onClick={() => pick(randomDay())}>
        <Icon name="shuffle" size={18} />
        {text.random}
      </button>
    </div>
  )
}

export function Stats() {
  const { text, streak, game, daily } = useGame()
  return (
    <dl className="stats">
      <div>
        <dt>{text.streak}</dt>
        <dd>{text.streakDays(streak)}</dd>
      </div>
      <div>
        <dt>{text.longest}</dt>
        <dd>{SAMPLE.longest}</dd>
      </div>
      <div>
        <dt>{text.played}</dt>
        <dd>{SAMPLE.played + (daily && game.done ? 1 : 0)}</dd>
      </div>
    </dl>
  )
}

export function ModeSwitch({ className = 'modes' }: { className?: string }) {
  const { mode, setMode, text } = useGame()
  return (
    <div className={className} role="group" aria-label={text.mode}>
      {(['maze', 'nonogram'] as Mode[]).map((item) => (
        <button key={item} type="button" aria-pressed={item === mode} onClick={() => setMode(item)}>
          {text[item]}
        </button>
      ))}
    </div>
  )
}

export function Actions({ labels = true }: { labels?: boolean }) {
  const { text, undo, restart, hint, game, mode, tool, setTool } = useGame()
  const items = [
    { icon: 'undo', label: text.undo, run: undo, off: game.done },
    { icon: 'restart', label: text.restart, run: restart, off: game.done },
    { icon: 'hint', label: text.hint, run: hint, off: game.done },
  ] as const
  return (
    <div className="actions">
      {mode === 'nonogram' && (
        <div className="tools" role="group">
          <button
            type="button"
            aria-pressed={tool === 1}
            aria-label={text.fill}
            title={text.fill}
            onClick={() => setTool(1)}
          >
            <i className="swatch" />
          </button>
          <button
            type="button"
            aria-pressed={tool === 2}
            aria-label={text.mark}
            title={text.mark}
            onClick={() => setTool(2)}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
      {items.map((item) => (
        <button
          key={item.icon}
          type="button"
          className="button"
          aria-label={item.label}
          title={item.label}
          disabled={item.off}
          onClick={item.run}
        >
          <Icon name={item.icon} size={18} />
          {labels && <span>{item.label}</span>}
        </button>
      ))}
    </div>
  )
}

export function Result() {
  const { text, share, game, mode, steps, maze, daily, streak } = useGame()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(share)
    } catch {
      const area = document.createElement('textarea')
      area.value = share
      document.body.append(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  return (
    <section className="result" aria-live="polite">
      <h2>{mode === 'maze' && steps === maze.par ? text.perfect : text.solved}</h2>
      <p>
        {mode === 'maze' ? `${text.steps(steps)}, ${text.best(maze.par)}` : clock(game.seconds)}
        {'. '}
        {daily ? `${text.streak}: ${text.streakDays(streak)}.` : `${text.training}.`}
      </p>
      <pre>{share}</pre>
      <button type="button" className="button primary" onClick={copy}>
        <Icon name="copy" size={18} />
        {copied ? text.copied : text.copy}
      </button>
      <p className="muted">
        {text.next} {untilMidnight()}
      </p>
    </section>
  )
}

const wallsOf = (maze: Maze) => {
  let path = 'M0 0H10V10H0Z'
  maze.open.forEach((open, cell) => {
    const x = cell % SIZE
    const y = Math.floor(cell / SIZE)
    if (x < SIZE - 1 && !(open & E)) path += `M${x + 1} ${y}v1`
    if (y < SIZE - 1 && !(open & S)) path += `M${x} ${y + 1}h1`
  })
  return path
}
const center = (cell: number) => `${(cell % SIZE) + 0.5} ${Math.floor(cell / SIZE) + 0.5}`
const corner = (cell: number) => `translate(${cell % SIZE} ${Math.floor(cell / SIZE)})`

export function MazeArt(props: { maze: Maze; trail: number[]; hinted?: number[]; marker?: boolean }) {
  const { maze, trail, hinted = [] } = props
  const unlocked = maze.keys.every((key) => trail.includes(key))
  const at = trail[trail.length - 1]
  return (
    <svg viewBox="-0.08 -0.08 10.16 10.16" className="maze-art" aria-hidden>
      <g transform={corner(maze.exit)} className="exit" data-open={unlocked || undefined}>
        <rect x=".14" y=".14" width=".72" height=".72" rx=".08" />
        <path d="M.34 .5h.3M.52 .36l.14 .14-.14 .14" />
      </g>
      {hinted.length > 1 && <polyline className="hinted" points={hinted.map(center).join(' ')} />}
      {trail.length > 1 && <polyline className="trail" points={trail.map(center).join(' ')} />}
      {maze.keys.map((key) => (
        <g key={key} transform={corner(key)} className="key" data-taken={trail.includes(key) || undefined}>
          <circle cx=".34" cy=".5" r=".15" />
          <path d="M.49 .5h.32M.68 .5v.15M.8 .5v.12" />
        </g>
      ))}
      <path className="walls" d={wallsOf(maze)} />
      {props.marker && at !== undefined && (
        <circle
          className="marker"
          r=".24"
          cx="0"
          cy="0"
          style={{ transform: `translate(${(at % SIZE) + 0.5}px, ${Math.floor(at / SIZE) + 0.5}px)` }}
        />
      )}
    </svg>
  )
}

function MazeBoard() {
  const { maze, game, slide, goTo, text, language, steps, collected } = useGame()
  const from = useRef<{ x: number; y: number } | null>(null)
  const at = game.trail[game.trail.length - 1]!
  const onUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!from.current) return
    const dx = event.clientX - from.current.x
    const dy = event.clientY - from.current.y
    from.current = null
    if (Math.hypot(dx, dy) > 18) {
      const dir: Dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? E : W) : dy > 0 ? S : N
      return slide(dir)
    }
    const box = event.currentTarget.getBoundingClientRect()
    const x = Math.floor(((event.clientX - box.left) / box.width) * SIZE)
    const y = Math.floor(((event.clientY - box.top) / box.height) * SIZE)
    goTo(y * SIZE + x)
  }
  return (
    <div
      className="board maze"
      data-done={game.done || undefined}
      onPointerDown={(event) => {
        from.current = { x: event.clientX, y: event.clientY }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerUp={onUp}
    >
      <MazeArt maze={maze} trail={game.trail} hinted={game.hinted} marker />
      <p className="visually-hidden" aria-live="polite" lang={language}>
        {`${text.board}: ${(at % SIZE) + 1}, ${Math.floor(at / SIZE) + 1}. ${text.steps(steps)}. ${text.keys}: ${collected.length}/3.`}
      </p>
    </div>
  )
}

function NonogramBoard() {
  const { nonogram, game, paint, tool, cursor, setCursor } = useGame()
  const stroke = useRef<{ value: number; last: number } | null>(null)
  const cellAt = (event: PointerEvent) => {
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-cell]')
    return target ? Number(target.dataset.cell) : null
  }
  const complete = (index: number, row: boolean) => {
    const cells = Array.from({ length: SIZE }, (_, i) => game.cells[row ? index * SIZE + i : i * SIZE + index] === 1)
    return clues(cells).join() === (row ? nonogram.rows : nonogram.cols)[index]!.join()
  }
  return (
    <div
      className="board nonogram"
      data-done={game.done || undefined}
      onContextMenu={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        const cell = cellAt(event)
        if (cell === null) return
        const brush = event.button === 2 ? 2 : tool
        const value = game.cells[cell] === brush ? 0 : brush
        stroke.current = { value, last: cell }
        setCursor(null)
        paint([cell], value, true)
      }}
      onPointerMove={(event) => {
        const cell = cellAt(event)
        if (!stroke.current || cell === null || cell === stroke.current.last) return
        stroke.current.last = cell
        paint([cell], stroke.current.value, false)
      }}
      onPointerUp={() => (stroke.current = null)}
      onPointerCancel={() => (stroke.current = null)}
    >
      <div className="clues-top">
        {nonogram.cols.map((runs, i) => (
          <span key={i} data-complete={complete(i, false) || undefined}>
            {runs.map((run, j) => (
              <b key={j}>{run}</b>
            ))}
          </span>
        ))}
      </div>
      <div className="clues-left">
        {nonogram.rows.map((runs, i) => (
          <span key={i} data-complete={complete(i, true) || undefined}>
            {runs.map((run, j) => (
              <b key={j}>{run}</b>
            ))}
          </span>
        ))}
      </div>
      <div className="cells">
        {game.cells.map((value, i) => (
          <div
            key={i}
            data-cell={i}
            data-value={value}
            data-hinted={game.hinted.includes(i) || undefined}
            data-cursor={cursor === i || undefined}
          />
        ))}
      </div>
    </div>
  )
}

export function Board() {
  const { mode } = useGame()
  return mode === 'maze' ? <MazeBoard /> : <NonogramBoard />
}

export function Thumbnail({ day }: { day: string }) {
  const { mode } = useGame()
  const maze = mazeFor(day)
  if (mode === 'nonogram')
    return (
      <svg viewBox="-0.1 -0.1 10.2 10.2" className="nonogram-art" aria-hidden>
        {wasPlayed(day) &&
          nonogramFor(day).solution.map(
            (filled, i) =>
              filled && <rect key={i} x={(i % SIZE) + 0.04} y={Math.floor(i / SIZE) + 0.04} width=".92" height=".92" />,
          )}
        <path d="M0 0H10V10H0ZM5 0V10M0 5H10" />
      </svg>
    )
  return <MazeArt maze={maze} trail={wasPlayed(day) ? maze.route : []} />
}
