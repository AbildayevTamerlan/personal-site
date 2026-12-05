import { Bot, Hammer } from 'lucide-react'
import type { MessageKey } from '../i18n'
import type { Status } from '../data/subjects'
import { useI18n, usePageMeta } from '../i18n/LanguageProvider'
import { LINKS } from '../lib/navigation'
import { PageHeading } from '../components/PageHeading'
import { StatusBadge } from '../components/Status'
import { ExternalLink } from '../components/ExternalLink'

const PROJECTS: { title: MessageKey; text: MessageKey; status: Status; label: MessageKey }[] = [
  { title: 'proj.tests.title', text: 'proj.tests.text', status: 'inProgress', label: 'proj.status.inProgress' },
  { title: 'proj.reader.title', text: 'proj.reader.text', status: 'planned', label: 'proj.status.planned' },
]

const SKILLS: MessageKey[] = ['proj.skills.python', 'proj.skills.cpp', 'proj.skills.java', 'proj.skills.web']

export default function Projects() {
  const { t } = useI18n()
  usePageMeta('projects')

  return (
    <>
      <PageHeading>{t('proj.h1')}</PageHeading>
      <p className="mt-5 max-w-[62ch] text-[1.08rem] text-muted">{t('proj.intro')}</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {[
          { icon: Hammer, title: t('proj.track.self.title'), text: t('proj.track.self.text') },
          { icon: Bot, title: t('proj.track.ai.title'), text: t('proj.track.ai.text') },
        ].map(({ icon: Icon, title, text }) => (
          <article key={title} className="card p-6 sm:p-7">
            <Icon aria-hidden="true" className="size-7 text-ice" strokeWidth={1.6} />
            <h2 className="mt-4 text-[1.25rem] font-semibold tracking-[-0.01em] text-snow">{title}</h2>
            <p className="mt-2 text-muted">{text}</p>
          </article>
        ))}
      </div>

      <section aria-labelledby="current" className="mt-16">
        <h2 id="current" className="section-title">
          {t('proj.current.h2')}
        </h2>
        <ul className="mt-5 grid gap-4 md:grid-cols-2">
          {PROJECTS.map((p) => (
            <li key={p.title} className="card flex flex-col gap-3 p-6 sm:p-7">
              <StatusBadge status={p.status} label={t(p.label)} />
              <h3 className="text-[1.2rem] leading-snug font-semibold text-snow">{t(p.title)}</h3>
              <p className="text-muted">{t(p.text)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[0.98rem] text-muted">{t('proj.more')}</p>
      </section>

      <section aria-labelledby="skills" className="mt-16">
        <h2 id="skills" className="section-title">
          {t('proj.skills.h2')}
        </h2>
        <ul className="mt-5 flex flex-wrap gap-2.5">
          {SKILLS.map((k) => (
            <li
              key={k}
              className="rounded-lg border border-amber/35 bg-amber/[0.07] px-3.5 py-1.5 text-[1rem] font-semibold text-amber"
            >
              {t(k)}
            </li>
          ))}
        </ul>
        <p className="mt-7">
          <ExternalLink href={LINKS.github} className="link inline-flex min-h-11 items-center gap-1.5 font-medium">
            {t('proj.github')}
          </ExternalLink>
        </p>
      </section>
    </>
  )
}
