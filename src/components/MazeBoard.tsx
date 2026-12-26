import { useRef, type PointerEvent } from 'react'
import { E, N, S, SIZE, W, columnOf, rowOf, type Dir } from '../engine/grid'
import { exitsFrom, type Maze } from '../engine/maze'
import { keysFound, type MazeAction, type MazeGame } from '../game/maze-game'
import { useLanguage } from '../hooks/useLanguage'
import styles from './MazeBoard.module.scss'

const SWIPE_PX = 18

function wallPath({ open }: Maze) {
  let path = `M0 0H${SIZE}V${SIZE}H0Z`
  open.forEach((ways, cell) => {
    const x = columnOf(cell)
    const y = rowOf(cell)
    if (x < SIZE - 1 && !(ways & E)) path += `M${x + 1} ${y}v1`
    if (y < SIZE - 1 && !(ways & S)) path += `M${x} ${y + 1}h1`
  })
  return path
}

const points = (cells: number[]) => cells.map((cell) => `${columnOf(cell) + 0.5} ${rowOf(cell) + 0.5}`).join(' ')
const corner = (cell: number) => `translate(${columnOf(cell)} ${rowOf(cell)})`

export function MazeBoard(props: { maze: Maze; game: MazeGame; onAction: (action: MazeAction) => void }) {
  const { maze, game, onAction } = props
  const { text } = useLanguage()
  const origin = useRef<{ x: number; y: number } | null>(null)
  const at = game.trail[game.trail.length - 1]
  const found = keysFound(maze, game.trail)

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!origin.current) return
    const dx = event.clientX - origin.current.x
    const dy = event.clientY - origin.current.y
    origin.current = null
    if (Math.hypot(dx, dy) > SWIPE_PX) {
      const sideways: Dir = dx > 0 ? E : W
      const upright: Dir = dy > 0 ? S : N
      return onAction({ type: 'slide', dir: Math.abs(dx) > Math.abs(dy) ? sideways : upright })
    }
    const box = event.currentTarget.getBoundingClientRect()
    const column = Math.floor(((event.clientX - box.left) / box.width) * SIZE)
    const row = Math.floor(((event.clientY - box.top) / box.height) * SIZE)
    onAction({ type: 'goTo', cell: row * SIZE + column })
  }

  return (
    <>
      <div
        className={styles.board}
        role="application"
        aria-label={text.board.maze}
        tabIndex={0}
        data-board
        onPointerDown={(event) => {
          origin.current = { x: event.clientX, y: event.clientY }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (origin.current = null)}
      >
        <svg viewBox="-0.08 -0.08 10.16 10.16" aria-hidden>
          <g
            transform={corner(maze.exit)}
            className={styles.exit}
            data-open={found.length === maze.keys.length || undefined}
          >
            <rect x=".14" y=".14" width=".72" height=".72" rx=".08" />
            <path d="M.34 .5h.3M.52 .36l.14 .14-.14 .14" />
          </g>
          {game.hinted.length > 1 && <polyline className={styles.hint} points={points(game.hinted)} />}
          {game.trail.length > 1 && <polyline className={styles.trail} points={points(game.trail)} />}
          {maze.keys.map((key) => (
            <g key={key} transform={corner(key)} className={styles.key} data-found={found.includes(key) || undefined}>
              <circle cx=".34" cy=".5" r=".15" />
              <path d="M.49 .5h.32M.68 .5v.15M.8 .5v.12" />
            </g>
          ))}
          <path className={styles.walls} d={wallPath(maze)} />
          <circle
            className={styles.marker}
            r=".24"
            style={{ transform: `translate(${columnOf(at) + 0.5}px, ${rowOf(at) + 0.5}px)` }}
          />
        </svg>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {[
          text.board.position(rowOf(at) + 1, columnOf(at) + 1),
          text.board.open(
            exitsFrom(maze.open, at)
              .map((dir) => text.board.ways[dir])
              .join(', '),
          ),
          text.board.keys(found.length),
        ].join(' ')}
      </p>
    </>
  )
}
