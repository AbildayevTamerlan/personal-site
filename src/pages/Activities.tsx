import { Medal, ShieldHalf } from 'lucide-react'
import type { MessageKey } from '../i18n'
import { useI18n, usePageMeta } from '../i18n/LanguageProvider'
import { PageHeading } from '../components/PageHeading'

const HOBBIES: MessageKey[] = [
  'act.hobbies.reading',
  'act.hobbies.economics',
  'act.hobbies.manga',
  'act.hobbies.chess',
]

/** 11 medals: 4 first, 4 second, 3 third places. Decorative; the sentence carries the facts. */
const MEDALS = [
  { count: 4, fill: '#f5b544' },
  { count: 4, fill: '#cfdbe8' },
  { count: 3, fill: '#c98b5b' },
]

export default function Activities() {
  const { t } = useI18n()
  usePageMeta('activities')

  return (
    <>
      <PageHeading>{t('act.h1')}</PageHeading>

      <section aria-labelledby="hobbies" className="mt-12">
        <h2 id="hobbies" className="section-title">
          {t('act.hobbies.h2')}
        </h2>
        <ul className="mt-5 flex flex-wrap gap-2.5">
          {HOBBIES.map((k) => (
            <li
              key={k}
              className="rounded-full border border-ice/20 bg-surface/80 px-4 py-2 text-[1.02rem] font-medium text-snow"
            >
              {t(k)}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="achievements" className="mt-14">
        <h2 id="achievements" className="section-title">
          {t('act.achievements.h2')}
        </h2>
        <div className="card mt-5 max-w-3xl p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
            <Medal aria-hidden="true" className="size-10 shrink-0 text-amber" strokeWidth={1.5} />
            <p className="max-w-[56ch] text-[1.12rem] leading-relaxed text-snow">{t('act.achievements.football')}</p>
          </div>
          <div aria-hidden="true" className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 sm:ml-[4.5rem]">
            {MEDALS.map((m) => (
              <span key={m.fill} className="flex gap-1.5">
                {Array.from({ length: m.count }, (_, i) => (
                  <svg key={i} viewBox="0 0 16 22" className="h-6 w-4">
                    <path d="M4 0h3l1 7-3 1zM12 0H9L8 7l3 1z" fill="#9cd3f5" opacity="0.55" />
                    <circle cx="8" cy="15" r="6" fill={m.fill} />
                    <circle cx="8" cy="15" r="3.6" fill="none" stroke="#0b1630" strokeOpacity="0.35" />
                  </svg>
                ))}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="extra" className="mt-14">
        <h2 id="extra" className="section-title">
          {t('act.extra.h2')}
        </h2>
        <div className="card mt-5 flex max-w-3xl items-start gap-4 p-6">
          <ShieldHalf aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-ice" strokeWidth={1.6} />
          <p className="text-snow">{t('act.extra.military')}</p>
        </div>
      </section>
    </>
  )
}
