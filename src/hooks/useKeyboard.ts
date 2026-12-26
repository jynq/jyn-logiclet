import { useEffect, useEffectEvent } from 'react'
import { E, N, S, W, type Dir } from '../engine/grid'

const ARROWS: Record<string, Dir> = { ArrowUp: N, ArrowRight: E, ArrowDown: S, ArrowLeft: W }
const LETTERS: Record<string, Dir> = { KeyW: N, KeyD: E, KeyS: S, KeyA: W }

export type Shortcuts = {
  letters: boolean
  onMove: (dir: Dir) => void
  onUndo: () => void
  onRestart: () => void
  onHint: () => void
  onFill?: () => void
  onCross?: () => void
}

export function useKeyboard(shortcuts: Shortcuts) {
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey || document.querySelector('dialog[open]')) return
    const { letters, onMove, onUndo, onRestart, onHint, onFill, onCross } = shortcuts
    const dir = ARROWS[event.key] ?? (letters ? LETTERS[event.code] : undefined)
    const onControl = event.target instanceof Element && event.target.closest('button, a, input')
    const run = (action?: () => void) => {
      if (!action) return
      event.preventDefault()
      action()
    }
    if (dir) return run(() => onMove(dir))
    if (event.key === ' ' && !onControl) return run(onFill)
    if (!letters) return
    const key = event.key.toLowerCase()
    if (key === 'z') run(onUndo)
    if (key === 'r') run(onRestart)
    if (key === 'h') run(onHint)
    if (key === 'x') run(onCross)
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
}
