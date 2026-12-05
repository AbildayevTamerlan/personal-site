import { createContext, useContext, useEffect } from 'react'
import type { Lang, MessageKey, Page } from '.'

export interface I18n {
  lang: Lang
  t: (key: MessageKey, vars?: Record<string, string | number>) => string
}

export const I18nContext = createContext<I18n | null>(null)

export function useI18n(): I18n {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside LanguageProvider')
  return ctx
}

/** Sets document.title and the meta description for the current page and language. */
export function usePageMeta(page: Page | 'notFound') {
  const { t } = useI18n()
  useEffect(() => {
    document.title = t(`meta.${page}.title`)
    const description = page === 'notFound' ? t('meta.home.description') : t(`meta.${page}.description`)
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'description'
      document.head.appendChild(meta)
    }
    meta.content = description
  }, [page, t])
}
