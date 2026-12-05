import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/LanguageProvider'
import { LINKS } from '../lib/navigation'
import { ExternalLink } from './ExternalLink'

export function Footer() {
  const { lang, t } = useI18n()
  return (
    <footer className="border-t border-ice/10 bg-night/90 backdrop-blur-sm">
      <div className="page-wrap flex flex-col gap-3 py-6 text-[0.95rem] text-muted sm:flex-row sm:items-center sm:justify-between">
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          <li>
            <ExternalLink href={LINKS.github} className="link inline-flex min-h-11 items-center gap-1.5">
              {t('link.github')}
            </ExternalLink>
          </li>
          <li>
            <ExternalLink href={LINKS.linkedin} className="link inline-flex min-h-11 items-center gap-1.5">
              {t('link.linkedin')}
            </ExternalLink>
          </li>
          <li>
            <Link
              to={`/${lang}/contact`}
              state={{ scrollTo: 'privacy' }}
              className="link inline-flex min-h-11 items-center"
            >
              {t('footer.privacy')}
            </Link>
          </li>
        </ul>
        <p>{t('footer.copyright')}</p>
      </div>
    </footer>
  )
}
