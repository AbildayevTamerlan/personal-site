import { Link } from 'react-router-dom'
import { useI18n, usePageMeta } from '../i18n/LanguageProvider'
import { PageHeading } from '../components/PageHeading'

export default function NotFound() {
  const { lang, t } = useI18n()
  usePageMeta('notFound')
  return (
    <div className="py-10">
      <PageHeading>{t('notFound.h1')}</PageHeading>
      <p className="mt-5 text-[1.1rem] text-muted">{t('notFound.text')}</p>
      <p className="mt-6">
        <Link to={`/${lang}/`} className="link inline-flex min-h-11 items-center font-medium">
          {t('notFound.link')}
        </Link>
      </p>
    </div>
  )
}
