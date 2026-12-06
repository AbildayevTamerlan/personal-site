import { createContext, useContext, useEffect, useState } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

/** Live value of prefers-reduced-motion (reacts when the system setting changes). */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => window.matchMedia(QUERY).matches)
  useEffect(() => {
    const mq = window.matchMedia(QUERY)
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}

/** True when the browser asks to save data (Save-Data / data saver). Not all browsers expose it. */
export function prefersSaveData(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  return connection?.saveData === true
}

export type SnowPref = 'on' | 'off'
export const SNOW_KEY = 'site.snow'

export function readSnowPref(): SnowPref | null {
  try {
    const value = window.localStorage.getItem(SNOW_KEY)
    return value === 'on' || value === 'off' ? value : null
  } catch {
    return null
  }
}

export function storeSnowPref(pref: SnowPref): void {
  try {
    window.localStorage.setItem(SNOW_KEY, pref)
  } catch {
    // Storage unavailable: the preference just won't persist.
  }
}

export interface SnowState {
  enabled: boolean
  toggle: () => void
}

export const SnowContext = createContext<SnowState | null>(null)

export function useSnow(): SnowState {
  const ctx = useContext(SnowContext)
  if (!ctx) throw new Error('useSnow must be used inside SnowProvider')
  return ctx
}
