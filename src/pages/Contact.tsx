import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useI18n, usePageMeta } from '../i18n/context'
import { LINKS, readNavState } from '../lib/navigation'
import { PageHeading } from '../components/PageHeading'
import { ExternalLink } from '../components/ExternalLink'

export default function Contact() {
  const { t } = useI18n()
  usePageMeta('contact')
  const location = useLocation()
  const privacyRef = useRef<HTMLHeadingElement>(null)

  // Footer "Privacy" link: land on the privacy heading.
  useEffect(() => {
    if (readNavState(location.state).scrollTo !== 'privacy') return
    const el = privacyRef.current
    if (!el) return
    el.scrollIntoView({ block: 'start' })
    el.focus({ preventScroll: true })
  }, [location.key, location.state])

  return (
    <>
      <PageHeading>{t('contact.h1')}</PageHeading>
      <p className="mt-5 max-w-[60ch] text-[1.15rem] text-snow">{t('contact.text')}</p>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:max-w-4xl">
        {[
          { href: LINKS.linkedin, label: t('contact.linkedin') },
          { href: LINKS.github, label: t('contact.github') },
        ].map(({ href, label }) => (
          <li key={href}>
            <ExternalLink
              href={href}
              className="card card-lift flex min-h-20 items-center gap-3 px-6 py-5 text-[1.15rem] font-semibold text-ice"
              iconClassName="ml-auto size-5"
            >
              {label}
            </ExternalLink>
          </li>
        ))}
      </ul>

      <section aria-labelledby="privacy" className="mt-20 max-w-[70ch]">
        <h2 id="privacy" ref={privacyRef} tabIndex={-1} className="section-title scroll-mt-32 outline-none">
          {t('privacy.h2')}
        </h2>
        <div className="mt-5 space-y-4 text-muted">
          <p>{t('privacy.p1')}</p>
          <p>{t('privacy.p2')}</p>
          <p>{t('privacy.p3')}</p>
          <p>
            <a href="./third-party-licenses.txt" className="link">
              {t('privacy.licenses')}
            </a>
          </p>
        </div>
      </section>
    </>
  )
}
