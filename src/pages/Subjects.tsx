import { useMemo, useState } from 'react'
import { GROUPS, STATUSES, subjects } from '../data/subjects'
import { useI18n, usePageMeta } from '../i18n/LanguageProvider'
import { PageHeading } from '../components/PageHeading'
import { StatusFilter, SubjectGroup, type Filter } from '../components/subjects'

export default function Subjects() {
  const { t } = useI18n()
  usePageMeta('subjects')
  const [filter, setFilter] = useState<Filter>('all')

  const counts = useMemo(() => {
    const c = { all: subjects.length } as Record<Filter, number>
    for (const s of STATUSES) c[s] = subjects.filter((x) => x.status === s).length
    return c
  }, [])

  const shown = filter === 'all' ? subjects : subjects.filter((s) => s.status === filter)

  return (
    <>
      <PageHeading>{t('subjects.h1')}</PageHeading>
      <p className="mt-5 max-w-[66ch] text-[1.08rem] text-muted">{t('subjects.intro')}</p>

      <div className="mt-8">
        <StatusFilter value={filter} counts={counts} onChange={setFilter} />
        <p aria-live="polite" className="mt-4 text-[0.95rem] text-muted">
          {t('subjects.count', { n: shown.length })}
        </p>
      </div>

      <div className="mt-10">
        {GROUPS.map((g) => {
          const items = shown.filter((s) => s.group === g)
          return items.length ? <SubjectGroup key={g} group={g} items={items} /> : null
        })}
      </div>
    </>
  )
}
