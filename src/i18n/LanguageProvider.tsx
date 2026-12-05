import { useEffect, useMemo, type ReactNode } from 'react'
import { dictionaries, format, storeLang, type Lang } from '.'
import { I18nContext, type I18n } from './context'

export function LanguageProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = lang
    storeLang(lang)
  }, [lang])

  const value = useMemo<I18n>(() => {
    const dict = dictionaries[lang]
    return {
      lang,
      t: (key, vars) => (vars ? format(dict[key], vars) : dict[key]),
    }
  }, [lang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
