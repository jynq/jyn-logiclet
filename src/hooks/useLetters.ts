import { useState } from 'react'

const STORAGE_KEY = 'logiclet-letters'

export function useLetters() {
  const [letters, setLetters] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) !== 'off'
    } catch {
      return true
    }
  })
  const change = (next: boolean) => {
    setLetters(next)
    try {
      localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off')
    } catch {}
  }
  return [letters, change] as const
}
