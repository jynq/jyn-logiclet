import { useEffect, useReducer } from 'react'
import { toDay } from '../days/days'
import { gameOf, openSession, playSession, toSave } from '../game/session'
import { readSave, writeSave } from '../storage/save'

const DATE_CHECK_MS = 15_000

export function useSession() {
  const [session, dispatch] = useReducer(playSession, null, () => openSession(readSave(), toDay(new Date())))
  const game = gameOf(session)
  const running = game.started && !game.done

  useEffect(() => writeSave(toSave(session)), [session])

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      if (!document.hidden) dispatch({ type: 'tick' })
    }, 1000)
    return () => clearInterval(timer)
  }, [running])

  useEffect(() => {
    const check = (returning: boolean) => dispatch({ type: 'date', today: toDay(new Date()), returning })
    const timer = setInterval(() => check(false), DATE_CHECK_MS)
    const onVisible = () => {
      if (!document.hidden) check(true)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  return [session, dispatch] as const
}
