import type { ReactNode } from 'react'
import { ExternalLink as ExternalIcon } from 'lucide-react'
import { useI18n } from '../i18n/LanguageProvider'

/** External link: new tab, no opener, a hidden "(opens in a new tab)" and a decorative icon. */
export function ExternalLink({
  href,
  children,
  className = 'link',
  iconClassName = 'size-3.5',
}: {
  href: string
  children: ReactNode
  className?: string
  iconClassName?: string
}) {
  const { t } = useI18n()
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> {t('link.newTab')}</span>
      <ExternalIcon aria-hidden="true" className={`shrink-0 opacity-80 ${iconClassName}`} strokeWidth={2} />
    </a>
  )
}
