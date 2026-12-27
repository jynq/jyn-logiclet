import { useRef, type CSSProperties, type PointerEvent } from 'react'
import { SIZE, columnOf, rowOf } from '../engine/grid'
import { CROSSED, EMPTY, FILLED, columnCells, rowCells, runsOf, type Cell, type Nonogram } from '../engine/nonogram'
import type { NonogramAction, NonogramGame } from '../game/nonogram-game'
import { useLanguage } from '../hooks/useLanguage'
import styles from './NonogramBoard.module.scss'

const CLUE_LINE = 0.59
const clueUnits = (columns: number[][]) =>
  Math.ceil((Math.max(...columns.map((runs) => runs.length)) * CLUE_LINE + 0.15) * 2) / 2

function cellUnder(event: PointerEvent) {
  const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-cell]')
  return target ? Number(target.dataset.cell) : null
}

function cellsBetween(from: number, to: number) {
  const dx = columnOf(to) - columnOf(from)
  const dy = rowOf(to) - rowOf(from)
  const count = Math.max(Math.abs(dx), Math.abs(dy))
  return Array.from(
    { length: count },
    (_, i) =>
      Math.round(rowOf(from) + (dy * (i + 1)) / count) * SIZE + Math.round(columnOf(from) + (dx * (i + 1)) / count),
  )
}

type Props = {
  nonogram: Nonogram
  game: NonogramGame
  tool: Cell
  cursor: number | null
  onCursor: (cell: number | null) => void
  onAction: (action: NonogramAction) => void
}

export function NonogramBoard({ nonogram, game, tool, cursor, onCursor, onAction }: Props) {
  const { text } = useLanguage()
  const stroke = useRef<{ from: Cell; value: Cell; last: number } | null>(null)

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const cell = cellUnder(event)
    if (cell === null || game.done) return
    const brush = event.button === 2 ? CROSSED : tool
    const from = game.cells[cell]
    const value = from === brush ? EMPTY : brush
    stroke.current = { from, value, last: cell }
    event.currentTarget.setPointerCapture(event.pointerId)
    onCursor(null)
    onAction({ type: 'paint', cells: [cell], value })
  }

  const onPointerMove = (event: PointerEvent) => {
    const current = stroke.current
    const cell = current && cellUnder(event)
    if (!current || cell === null || cell === current.last) return
    const cells = cellsBetween(current.last, cell).filter((item) => game.cells[item] === current.from)
    current.last = cell
    onAction({ type: 'paint', cells, value: current.value, continued: true })
  }

  const clue = (runs: number[], cells: number[], key: number) => (
    <span
      key={key}
      data-complete={runsOf(cells.map((cell) => game.cells[cell] === FILLED)).join() === runs.join() || undefined}
    >
      {runs.map((run, i) => (
        <b key={i}>{run}</b>
      ))}
    </span>
  )

  return (
    <>
      <div
        className={styles.board}
        style={{ '--clue-units': clueUnits(nonogram.columns) } as CSSProperties}
        role="application"
        aria-label={text.board.nonogram}
        tabIndex={0}
        data-board
        onContextMenu={(event) => event.preventDefault()}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => (stroke.current = null)}
        onPointerCancel={() => (stroke.current = null)}
      >
        <div className={styles.top} aria-hidden>
          {nonogram.columns.map((runs, i) => clue(runs, columnCells(i), i))}
        </div>
        <div className={styles.side} aria-hidden>
          {nonogram.rows.map((runs, i) => clue(runs, rowCells(i), i))}
        </div>
        <div className={styles.cells} aria-hidden>
          {game.cells.map((value, i) => (
            <div
              key={i}
              data-cell={i}
              data-value={value}
              data-marked={game.hinted.includes(i) || cursor === i || undefined}
            />
          ))}
        </div>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {cursor !== null &&
          [
            text.board.position(rowOf(cursor) + 1, columnOf(cursor) + 1),
            `${text.board.cell[game.cells[cursor]]}.`,
            text.board.clues(nonogram.rows[rowOf(cursor)].join(' '), nonogram.columns[columnOf(cursor)].join(' ')),
          ].join(' ')}
      </p>
    </>
  )
}
