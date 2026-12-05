import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { readNavState, useNavCount } from '../lib/navigation'

/** The page's single h1. After any in-app navigation it receives focus (tabIndex -1). */
export function PageHeading({ children, className = 'page-title' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const navCount = useNavCount()
  const location = useLocation()

  // Skip when the navigation asked for a specific section (e.g. the footer Privacy link).
  const toSection = Boolean(readNavState(location.state).scrollTo)

  useEffect(() => {
    if (navCount === 0 || toSection) return
    ref.current?.focus({ preventScroll: true })
  }, [navCount, toSection])

  return (
    <h1 ref={ref} tabIndex={-1} className={`${className} scroll-mt-28 outline-none`}>
      {children}
    </h1>
  )
}
