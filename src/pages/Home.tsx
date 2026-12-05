import { Link } from 'react-router-dom'
import { BookOpenText, ChevronRight, Compass, FolderGit2, GraduationCap, Mail, Medal } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { dictionaries, LANGS, type MessageKey } from '../i18n'
import { useI18n, usePageMeta } from '../i18n/LanguageProvider'
import { LINKS } from '../lib/navigation'
import { PageHeading } from '../components/PageHeading'
import { ExternalLink } from '../components/ExternalLink'

const SECTIONS: { to: string; key: MessageKey; icon: LucideIcon }[] = [
  { to: 'education', key: 'nav.education', icon: GraduationCap },
  { to: 'subjects', key: 'nav.subjects', icon: BookOpenText },
  { to: 'activities', key: 'nav.activities', icon: Medal },
  { to: 'projects', key: 'nav.projects', icon: FolderGit2 },
  { to: 'plans', key: 'nav.plans', icon: Compass },
  { to: 'contact', key: 'nav.contact', icon: Mail },
]

export default function Home() {
  const { lang, t } = useI18n()
  usePageMeta('home')

  return (
    <>
      <section className="pt-2 sm:pt-8 lg:pt-14">
        <PageHeading className="max-w-[11ch] text-[clamp(2.75rem,9vw,5.75rem)] leading-[0.98] font-[720] tracking-[-0.045em] text-snow">
          {t('home.h1')}
        </PageHeading>
        <div className="mt-6 max-w-[62ch] space-y-3 sm:mt-8">
          <p className="text-[1.125rem] leading-relaxed text-snow sm:text-[1.3rem]">{t('home.lead')}</p>
          <p className="text-[1.05rem] leading-relaxed text-muted sm:text-[1.15rem]">{t('home.direction')}</p>
        </div>
      </section>

      <section aria-labelledby="lang-heading" className="mt-12 sm:mt-16">
        <h2 id="lang-heading" className="text-[0.95rem] font-medium text-muted">
          {t('home.langHeading')}
        </h2>
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:inline-grid sm:gap-3">
          {LANGS.map((l) => {
            const active = l === lang
            return (
              <li key={l}>
                <Link
                  to={`/${l}/`}
                  lang={l}
                  hrefLang={l}
                  aria-current={active ? 'true' : undefined}
                  className={`flex min-h-14 items-center justify-center rounded-2xl border px-3 text-[1.05rem] font-semibold transition-colors sm:min-w-40 sm:px-6 sm:text-lg ${
                    active
                      ? 'border-amber bg-amber text-night shadow-[0_0_32px_-10px_rgba(245,181,68,0.75)]'
                      : 'border-ice/25 bg-surface/70 text-snow hover:border-ice/60'
                  }`}
                >
                  {dictionaries[l][`lang.${l}`]}
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="sections-heading" className="mt-14 sm:mt-20">
        <h2 id="sections-heading" className="section-title">
          {t('home.sectionsHeading')}
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map(({ to, key, icon: Icon }) => (
            <li key={to}>
              <Link
                to={`/${lang}/${to}`}
                className="card card-lift group flex min-h-20 items-center gap-4 px-5 py-4 text-snow"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-night/70 text-ice ring-1 ring-ice/15 transition-colors group-hover:text-amber">
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
                </span>
                <span className="flex-1 text-[1.1rem] font-semibold">{t(key)}</span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-amber"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <ExternalLink
          href={LINKS.github}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-ice/30 px-5 font-semibold text-ice transition-colors hover:border-ice hover:bg-ice/10"
          iconClassName="size-4"
        >
          {t('home.cta.github')}
        </ExternalLink>
        <ExternalLink
          href={LINKS.linkedin}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-ice/30 px-5 font-semibold text-ice transition-colors hover:border-ice hover:bg-ice/10"
          iconClassName="size-4"
        >
          {t('home.cta.linkedin')}
        </ExternalLink>
      </div>
    </>
  )
}
