import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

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

type SnowPref = 'on' | 'off'
const SNOW_KEY = 'site.snow'

function readSnowPref(): SnowPref | null {
  try {
    const value = window.localStorage.getItem(SNOW_KEY)
    return value === 'on' || value === 'off' ? value : null
  } catch {
    return null
  }
}

interface SnowState {
  enabled: boolean
  toggle: () => void
}

const SnowContext = createContext<SnowState | null>(null)

/** Snow is on by default, off by default under reduced motion; an explicit choice is remembered. */
export function SnowProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  const [pref, setPref] = useState<SnowPref | null>(readSnowPref)
  const enabled = pref ? pref === 'on' : !reduced

  const toggle = useCallback(() => {
    const next: SnowPref = enabled ? 'off' : 'on'
    setPref(next)
    try {
      window.localStorage.setItem(SNOW_KEY, next)
    } catch {
      // Preference just won't persist.
    }
  }, [enabled])

  const value = useMemo(() => ({ enabled, toggle }), [enabled, toggle])
  return <SnowContext.Provider value={value}>{children}</SnowContext.Provider>
}

export function useSnow(): SnowState {
  const ctx = useContext(SnowContext)
  if (!ctx) throw new Error('useSnow must be used inside SnowProvider')
  return ctx
}
