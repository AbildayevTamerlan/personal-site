import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { prefersSaveData, readSnowPref, SnowContext, storeSnowPref, useReducedMotion, type SnowPref } from './motion'

/**
 * Snow is on by default and remembers the visitor's choice. Under prefers-reduced-motion, or when the
 * browser asks to save data, it is off and a "snow on" saved on an earlier visit is ignored: only an
 * explicit "Start snow" in this visit turns it on (kept in memory, not in storage).
 */
export function SnowProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  const [pref, setPref] = useState<SnowPref | null>(readSnowPref)
  const [saveData] = useState(prefersSaveData)
  const [startedThisVisit, setStartedThisVisit] = useState(false)
  const enabled = reduced || saveData ? startedThisVisit : pref ? pref === 'on' : true

  const toggle = useCallback(() => {
    const next: SnowPref = enabled ? 'off' : 'on'
    setStartedThisVisit(next === 'on')
    setPref(next)
    storeSnowPref(next)
  }, [enabled])

  const value = useMemo(() => ({ enabled, toggle }), [enabled, toggle])
  return <SnowContext.Provider value={value}>{children}</SnowContext.Provider>
}
