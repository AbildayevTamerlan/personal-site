import { isLang, isPage, type Lang, type PAGES } from '../i18n'

/**
 * URL handling. The hash path #/:lang/:page is the site's only user input, so every
 * decision about it lives here, as pure functions that unit tests cover (T-03).
 * Unknown text from the address is never reused: it maps to a known page or to NOT_FOUND.
 */

/** Path segment used for "page not found"; it is not a page name, so the router shows NotFound. */
export const NOT_FOUND = 'not-found'

type KnownPage = (typeof PAGES)[number]

/** A known page name, '' for Home, or NOT_FOUND. Ignores case and a trailing slash. */
export function normalizePage(rest: string): KnownPage | '' | typeof NOT_FOUND {
  const value = rest.trim().replace(/\/+$/, '').toLowerCase()
  if (value === '') return ''
  return isPage(value) ? value : NOT_FOUND
}

/**
 * Target for an address whose language segment is not exactly kk, ru or en.
 * - "#/EN/plans"  → "/en/plans"   (language in another case)
 * - "#/subjects"  → "/{fallback}/subjects" (page without a language)
 * - "#/xx/plans"  → "/{fallback}/plans"
 * - "#/xx/<anything else>" → "/{fallback}/not-found"
 */
export function redirectForInvalidLang(langSegment: string | undefined, rest: string, fallback: Lang): string {
  const segment = (langSegment ?? '').trim().toLowerCase()
  if (isLang(segment)) return `/${segment}/${normalizePage(rest)}`
  if (isPage(segment) && rest === '') return `/${fallback}/${segment}`
  return `/${fallback}/${normalizePage(rest)}`
}

/** Path of the current page in another language, for the language switch. */
export function samePageIn(lang: Lang, pathname: string): string {
  const rest = pathname.split('/').slice(2).join('/')
  return `/${lang}/${normalizePage(rest)}`
}
