import { useId } from 'react'
import type { Group, Status, Subject } from '../data/subjects'
import { useI18n } from '../i18n/LanguageProvider'
import { StatusBadge } from './Status'

export type Filter = 'all' | Status

const FILTER_KEYS = {
  all: 'subjects.filter.all',
  completed: 'status.completed',
  inProgress: 'status.inProgress',
  planned: 'status.planned',
} as const

export function StatusFilter({
  value,
  counts,
  onChange,
}: {
  value: Filter
  counts: Record<Filter, number>
  onChange: (f: Filter) => void
}) {
  const { t } = useI18n()
  const selectId = useId()
  const name = useId()
  const options = Object.keys(FILTER_KEYS) as Filter[]

  return (
    <>
      {/* Phones: native select */}
      <div className="flex items-center gap-3 md:hidden">
        <label htmlFor={selectId} className="text-[0.95rem] font-medium text-muted">
          {t('subjects.filter.label')}
        </label>
        <select
          id={selectId}
          value={value}
          onChange={(e) => onChange(e.target.value as Filter)}
          className="min-h-11 flex-1 rounded-xl border border-ice/25 bg-surface px-3 text-snow"
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {t(FILTER_KEYS[o])} ({counts[o]})
            </option>
          ))}
        </select>
      </div>

      {/* Larger screens: radio buttons */}
      <fieldset className="hidden md:block">
        <legend className="mb-3 text-[0.95rem] font-medium text-muted">{t('subjects.filter.label')}</legend>
        <div className="flex flex-wrap gap-2">
          {options.map((o) => (
            <label key={o} className="relative">
              <input
                type="radio"
                name={name}
                value={o}
                checked={value === o}
                onChange={() => onChange(o)}
                className="peer sr-only"
              />
              <span className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-ice/20 px-4 text-[0.95rem] font-medium text-muted transition-colors peer-checked:border-amber peer-checked:bg-amber peer-checked:text-night peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-amber hover:border-ice/45 hover:text-snow peer-checked:hover:text-night">
                {t(FILTER_KEYS[o])}
                <span className="tabular-nums opacity-75">{counts[o]}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </>
  )
}

const STATUS_KEYS = {
  completed: 'status.completed',
  inProgress: 'status.inProgress',
  planned: 'status.planned',
} as const

export function SubjectCard({ subject }: { subject: Subject }) {
  const { lang, t } = useI18n()
  return (
    <li className="card flex flex-col gap-2 p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="pt-0.5 text-[0.8rem] font-medium tracking-[0.04em] text-muted tabular-nums">
          {subject.code ?? (
            <>
              <span aria-hidden="true">—</span>
              <span className="sr-only">{t('subjects.noCode')}</span>
            </>
          )}
        </span>
        <StatusBadge status={subject.status} label={t(STATUS_KEYS[subject.status])} />
      </div>
      <h3 className="text-[1.05rem] leading-snug font-semibold text-snow">{subject.name[lang]}</h3>
      {subject.descKey && <p className="text-[0.95rem] leading-relaxed text-muted">{t(subject.descKey)}</p>}
    </li>
  )
}

export function SubjectGroup({ group, items }: { group: Group; items: Subject[] }) {
  const { t } = useI18n()
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className="mt-12 first:mt-0">
      <h2 id={headingId} className="section-title flex items-baseline gap-3">
        {t(`group.${group}`)}
        <span className="text-base font-medium text-muted tabular-nums">{items.length}</span>
      </h2>
      <ul className="mt-5 grid gap-3 md:grid-cols-2">
        {items.map((s) => (
          <SubjectCard key={`${s.code ?? ''}${s.name.en}`} subject={s} />
        ))}
      </ul>
    </section>
  )
}
