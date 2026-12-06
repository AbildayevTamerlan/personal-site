import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, Pause, Play, Snowflake, X } from 'lucide-react'
import { dictionaries, LANGS, type MessageKey } from '../i18n'
import { useI18n } from '../i18n/context'
import { useSnow } from '../lib/motion'
import { samePageIn } from '../routing/resolve'

const NAV: { to: string; key: MessageKey }[] = [
  { to: '', key: 'nav.home' },
  { to: 'education', key: 'nav.education' },
  { to: 'subjects', key: 'nav.subjects' },
  { to: 'activities', key: 'nav.activities' },
  { to: 'projects', key: 'nav.projects' },
  { to: 'plans', key: 'nav.plans' },
  { to: 'contact', key: 'nav.contact' },
]

function Monogram() {
  return (
    <span
      aria-hidden="true"
      className="grid size-10 shrink-0 place-items-center rounded-xl border border-amber/45 bg-night text-[0.95rem] font-bold tracking-[-0.04em] text-amber shadow-[0_0_18px_-6px_rgba(245,181,68,0.6)]"
    >
      AT
    </span>
  )
}

function MainNav({ vertical = false, onNavigate }: { vertical?: boolean; onNavigate?: () => void }) {
  const { lang, t } = useI18n()
  return (
    <nav aria-label={t('nav.label')}>
      <ul className={vertical ? 'flex flex-col gap-1' : 'flex w-max flex-nowrap items-center gap-x-1'}>
        {NAV.map(({ to, key }) => (
          <li key={key}>
            <NavLink
              to={`/${lang}/${to}`}
              end
              onClick={onNavigate}
              className={({ isActive }) =>
                [
                  'relative inline-flex min-h-11 items-center rounded-lg px-3 text-[0.95rem] font-medium whitespace-nowrap transition-colors xl:px-2 xl:text-[0.92rem]',
                  vertical ? 'w-full text-lg' : '',
                  isActive
                    ? 'text-snow after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:rounded-full after:bg-amber xl:after:inset-x-2'
                    : 'text-muted hover:text-snow',
                  vertical && isActive ? 'after:hidden border-l-2 border-amber bg-night/60 rounded-l-none' : '',
                ].join(' ')
              }
            >
              {t(key)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function LanguageSwitch() {
  const { lang, t } = useI18n()
  const { pathname } = useLocation()
  return (
    <nav aria-label={t('lang.label')}>
      <ul className="flex rounded-xl bg-night/70 p-0.5 ring-1 ring-ice/15">
        {LANGS.map((l) => {
          const active = l === lang
          return (
            <li key={l}>
              <Link
                to={samePageIn(l, pathname)}
                lang={l}
                hrefLang={l}
                aria-current={active ? 'true' : undefined}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-[10px] px-2 text-sm font-semibold transition-colors ${
                  active ? 'bg-amber text-night' : 'text-muted hover:text-snow'
                }`}
              >
                {/* Visible short form, full name for assistive tech; the short form starts the full name. */}
                <span aria-hidden="true">{dictionaries[l][`lang.${l}.short`]}</span>
                <span className="sr-only">{dictionaries[l][`lang.${l}`]}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function SnowToggle() {
  const { t } = useI18n()
  const { enabled, toggle } = useSnow()
  const label = enabled ? t('snow.pause') : t('snow.start')
  const State = enabled ? Pause : Play
  return (
    <button
      type="button"
      onClick={toggle}
      title={label}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2.5 rounded-xl px-2.5 ring-1 ring-ice/15 transition-colors hover:bg-night/70 lg:px-3.5"
    >
      <span aria-hidden="true" className="relative inline-flex">
        <Snowflake className={`size-5 ${enabled ? 'text-ice' : 'text-muted'}`} strokeWidth={1.8} />
        <span className="absolute -right-1.5 -bottom-1.5 grid size-3.5 place-items-center rounded-full bg-amber text-night">
          <State className="size-2" strokeWidth={3} fill="currentColor" />
        </span>
      </span>
      <span className="text-[0.9rem] font-medium whitespace-nowrap text-snow max-lg:sr-only">{label}</span>
    </button>
  )
}

export function Header() {
  const { lang, t } = useI18n()
  const location = useLocation()
  // The menu stays open only on the page where it was opened, so navigation closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === location.pathname
  const setOpen = (next: boolean) => setOpenOn(next ? location.pathname : null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  // D-1: one row only when the logo, the full menu and the controls really fit; otherwise the menu
  // gets its own row. Measured (not a fixed breakpoint) because the needed width depends on the
  // language, the font rendering and the zoom level. The menu itself never wraps.
  const rowRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLAnchorElement>(null)
  const navRef = useRef<HTMLDivElement>(null)
  const controlsRef = useRef<HTMLDivElement>(null)
  const [oneRow, setOneRow] = useState(false)

  useLayoutEffect(() => {
    const row = rowRef.current
    const logo = logoRef.current
    const list = navRef.current?.querySelector('ul')
    const controls = controlsRef.current
    if (!row || !logo || !list || !controls) return
    const measure = () => {
      if (!window.matchMedia('(min-width: 768px)').matches) return setOneRow(false)
      const style = getComputedStyle(row)
      const available = row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      const gaps = 2 * (parseFloat(style.columnGap) || 0) + 4
      const needed = logo.offsetWidth + list.getBoundingClientRect().width + controls.offsetWidth + gaps
      setOneRow(needed + 8 <= available) // 8 px slack for sub-pixel rounding
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const el of [row, logo, list, controls]) observer.observe(el)
    document.fonts?.ready.then(measure)
    return () => observer.disconnect()
  }, [lang])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenOn(null)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      data-layout={oneRow ? 'one-row' : 'two-row'}
      className="sticky top-0 z-30 border-b border-ice/10 bg-surface/75 backdrop-blur-md backdrop-saturate-150"
    >
      <div ref={rowRef} className="page-wrap flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
        <Link
          ref={logoRef}
          to={`/${lang}/`}
          className="flex min-h-11 items-center gap-3 rounded-xl pr-2 text-snow"
        >
          <Monogram />
          {/* Name is the link text; on phones it is read but not shown, next to the monogram. */}
          <span className="sr-only text-[1.02rem] font-semibold tracking-[-0.01em] sm:not-sr-only">{t('site.name')}</span>
        </Link>

        <div
          ref={navRef}
          className={
            oneRow
              ? 'hidden min-w-0 md:ml-1 md:block md:flex-1'
              : 'order-last hidden w-full border-t border-ice/10 pt-1 md:block'
          }
        >
          <MainNav />
        </div>

        <div ref={controlsRef} className="ml-auto flex items-center gap-2">
          <LanguageSwitch />
          <SnowToggle />
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? t('menu.close') : t('menu.open')}
            onClick={() => setOpen(!open)}
            className="inline-flex size-11 items-center justify-center rounded-xl text-snow ring-1 ring-ice/15 hover:bg-night/70 md:hidden"
          >
            {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </div>

      <div id={panelId} hidden={!open} className="page-wrap border-t border-ice/10 pt-2 pb-4 md:hidden">
        <MainNav vertical onNavigate={() => setOpen(false)} />
      </div>
    </header>
  )
}
