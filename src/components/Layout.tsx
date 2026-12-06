import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useI18n } from '../i18n/context'
import { NavCountContext, readNavState } from '../lib/navigation'
import { Header } from './Header'
import { Footer } from './Footer'
import { WinterScene } from './WinterScene'

/** The address without its language segment: "/ru/subjects" → "subjects". */
const pageOf = (pathname: string) => pathname.split('/').slice(2).join('/')

export function Layout({ children }: { children: ReactNode }) {
  const { lang, t } = useI18n()
  const location = useLocation()
  const page = pageOf(location.pathname)
  const [navCount, setNavCount] = useState(0)
  const [announcement, setAnnouncement] = useState('')
  const previous = useRef<{ page: string; lang: string } | null>(null)

  useEffect(() => {
    const before = previous.current
    previous.current = { page, lang }
    if (!before) return // first render: leave focus and scroll alone

    if (before.page === page && before.lang !== lang) {
      // Language switch on the same page: focus stays where the visitor clicked (the switch),
      // and screen readers hear the new language. No scroll, no focus move.
      setAnnouncement(t(`lang.${lang}`))
      return
    }
    // Page navigation: back to the top (unless a section was requested); the page h1 takes focus.
    if (!readNavState(location.state).scrollTo) window.scrollTo(0, 0)
    setAnnouncement('')
    setNavCount((n) => n + 1)
  }, [location.key, location.state, page, lang, t])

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
        {/* Bottom padding keeps the last content above the mountains; the landscape then shows
            between the content and the footer, and the footer is the last thing on the page (D-5). */}
        <main id="main" tabIndex={-1} className="flex-1 pb-[max(0px,calc(var(--scene-h)-5rem))] outline-none">
          {/* Keyed by page, not by language: a language switch re-renders in place and keeps focus. */}
          <div key={page} className="page-enter page-wrap pt-10 pb-16 sm:pt-14 sm:pb-20">
            {children}
          </div>
        </main>
        <p id="lang-status" aria-live="polite" className="sr-only">
          {announcement}
        </p>
        <Footer />
      </div>
    </NavCountContext.Provider>
  )
}
