import { Link } from 'react-router-dom'
import { GraduationCap, Languages, School, ShieldHalf } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useI18n, usePageMeta } from '../i18n/LanguageProvider'
import { PageHeading } from '../components/PageHeading'

function EduCard({
  icon: Icon,
  title,
  children,
  className = '',
}: {
  icon: LucideIcon
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <article className={`card p-6 sm:p-7 ${className}`}>
      <Icon aria-hidden="true" className="size-7 text-amber" strokeWidth={1.6} />
      <h2 className="mt-4 text-[1.3rem] leading-snug font-semibold tracking-[-0.012em] text-snow">{title}</h2>
      <div className="mt-2 max-w-[62ch] text-muted">{children}</div>
    </article>
  )
}

export default function Education() {
  const { lang, t } = useI18n()
  usePageMeta('education')

  return (
    <>
      <PageHeading>{t('edu.h1')}</PageHeading>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <EduCard icon={GraduationCap} title={t('edu.kbtu.title')} className="md:col-span-2 sm:p-9">
          <p className="text-[1.08rem] text-snow">{t('edu.kbtu.text')}</p>
          <p className="mt-4">
            <Link to={`/${lang}/subjects`} className="link font-medium">
              {t('edu.kbtu.link')}
            </Link>
          </p>
        </EduCard>
        <EduCard icon={ShieldHalf} title={t('edu.military.title')}>
          <p>{t('edu.military.text')}</p>
        </EduCard>
        <EduCard icon={School} title={t('edu.lyceum.title')}>
          <p>{t('edu.lyceum.text')}</p>
        </EduCard>
      </div>

      <section className="mt-10 flex items-start gap-4">
        <Languages aria-hidden="true" className="mt-1 size-6 shrink-0 text-ice" strokeWidth={1.6} />
        <div>
          <h2 className="text-[1.15rem] font-semibold text-snow">{t('edu.languages.title')}</h2>
          <p className="text-muted">{t('edu.languages.text')}</p>
        </div>
      </section>
    </>
  )
}
