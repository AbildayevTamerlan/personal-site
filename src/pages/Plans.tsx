import type { MessageKey } from '../i18n'
import type { Status } from '../data/subjects'
import { useI18n, usePageMeta } from '../i18n/LanguageProvider'
import { PageHeading } from '../components/PageHeading'
import { WindowMark } from '../components/Status'

/** Now → Next → Study: nearer steps are lit windows, later ones are still dark. */
const STEPS: { key: MessageKey; mark: Status }[] = [
  { key: 'plans.now', mark: 'completed' },
  { key: 'plans.next', mark: 'inProgress' },
  { key: 'plans.study', mark: 'planned' },
]

export default function Plans() {
  const { t } = useI18n()
  usePageMeta('plans')

  return (
    <>
      <PageHeading>{t('plans.h1')}</PageHeading>
      <p className="mt-5 max-w-[62ch] text-[1.2rem] text-snow">{t('plans.intro')}</p>

      <ol className="relative mt-12 max-w-[64ch] space-y-9 border-l border-dashed border-ice/30 pl-9">
        {STEPS.map(({ key, mark }) => (
          <li key={key} className="relative">
            <span className="absolute top-1 -left-[2.86rem] grid size-7 place-items-center rounded-lg bg-night ring-1 ring-ice/20">
              <WindowMark status={mark} className="h-4 w-3.5" />
            </span>
            <p className="text-[1.12rem] leading-relaxed text-snow">{t(key)}</p>
          </li>
        ))}
      </ol>

      <p className="card mt-14 max-w-[64ch] p-6 text-muted">{t('plans.courses')}</p>
    </>
  )
}
