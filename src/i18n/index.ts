import { en, type Dictionary, type MessageKey } from './en'
import { ru } from './ru'
import { kk } from './kk'

export type { Dictionary, MessageKey }

export const LANGS = ['kk', 'ru', 'en'] as const
export type Lang = (typeof LANGS)[number]

export const dictionaries: Record<Lang, Dictionary> = { kk, ru, en }

export const PAGES = ['education', 'subjects', 'activities', 'projects', 'plans', 'contact'] as const
export type Page = 'home' | (typeof PAGES)[number]

export function isLang(value: string | null | undefined): value is Lang {
  return value != null && (LANGS as readonly string[]).includes(value)
}

export function isPage(value: string | null | undefined): value is (typeof PAGES)[number] {
  return value != null && (PAGES as readonly string[]).includes(value)
}

const LANG_KEY = 'site.lang'

export function readStoredLang(): Lang | null {
  try {
    const value = window.localStorage.getItem(LANG_KEY)
    return isLang(value) ? value : null
  } catch {
    return null
  }
}

export function storeLang(lang: Lang): void {
  try {
    window.localStorage.setItem(LANG_KEY, lang)
  } catch {
    // Storage can be unavailable (private mode, blocked): the site still works.
  }
}

/** Saved language → first browser language that is kk or ru → English. */
export function resolveLang(): Lang {
  const stored = readStoredLang()
  if (stored) return stored
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const tag of preferred) {
    const base = tag?.toLowerCase().split('-')[0]
    if (base === 'kk' || base === 'ru') return base
  }
  return 'en'
}

export function format(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  )
}
