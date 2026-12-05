import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useI18n } from '../i18n/LanguageProvider'
import { NavCountContext, readNavState } from '../lib/navigation'
import { Header } from './Header'
import { Footer } from './Footer'
import { WinterScene } from './WinterScene'

export function Layout({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const location = useLocation()
  const [navCount, setNavCount] = useState(0)
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    // A route change: back to the top (unless a section was requested); the page h1 then takes focus.
    if (!readNavState(location.state).scrollTo) window.scrollTo(0, 0)
    setNavCount((n) => n + 1)
  }, [location.key, location.state])

  return (
    <NavCountContext.Provider value={navCount}>
      <WinterScene />
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
        className="sr-only z-50 rounded-lg bg-amber px-4 py-3 font-semibold text-night focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t('a11y.skip')}
      </a>
      <div className="relative z-10 flex min-h-dvh flex-col">
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          <div key={location.pathname} className="page-enter page-wrap pt-10 pb-16 sm:pt-14 sm:pb-20">
            {children}
          </div>
        </main>
        <Footer />
        <div aria-hidden="true" className="h-[calc(var(--scene-h)*0.8)] shrink-0" />
      </div>
    </NavCountContext.Provider>
  )
}
