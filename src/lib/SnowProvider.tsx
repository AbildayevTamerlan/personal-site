import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { readSnowPref, SnowContext, storeSnowPref, useReducedMotion, type SnowPref } from './motion'

/** Snow is on by default, off by default under reduced motion; an explicit choice is remembered. */
export function SnowProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  const [pref, setPref] = useState<SnowPref | null>(readSnowPref)
  const enabled = pref ? pref === 'on' : !reduced

  const toggle = useCallback(() => {
    const next: SnowPref = enabled ? 'off' : 'on'
    setPref(next)
    storeSnowPref(next)
  }, [enabled])

  const value = useMemo(() => ({ enabled, toggle }), [enabled, toggle])
  return <SnowContext.Provider value={value}>{children}</SnowContext.Provider>
}
