import { describe, expect, it } from 'vitest'
import { NOT_FOUND, normalizePage, redirectForInvalidLang, samePageIn } from '../../src/routing/resolve'

describe('T-03 URL validation: #/:lang/:page never breaks and never reuses raw input (AC-16, FR-14)', () => {
  it('maps known pages, Home and unknown values', () => {
    expect(normalizePage('')).toBe('')
    expect(normalizePage('subjects')).toBe('subjects')
    expect(normalizePage('Subjects/')).toBe('subjects')
    expect(normalizePage('subjects/extra')).toBe(NOT_FOUND)
    expect(normalizePage('<img src=x onerror=alert(1)>')).toBe(NOT_FOUND)
    expect(normalizePage('../../etc/passwd')).toBe(NOT_FOUND)
    expect(normalizePage('a'.repeat(5000))).toBe(NOT_FOUND)
  })

  it('redirects an invalid language to the same known page in the fallback language', () => {
    expect(redirectForInvalidLang('xx', 'plans', 'ru')).toBe('/ru/plans')
    expect(redirectForInvalidLang('xx', '', 'kk')).toBe('/kk/')
    expect(redirectForInvalidLang(undefined, '', 'en')).toBe('/en/')
  })

  it('accepts a language in another case and a page without a language', () => {
    expect(redirectForInvalidLang('EN', 'plans', 'kk')).toBe('/en/plans')
    expect(redirectForInvalidLang('Ru', '', 'en')).toBe('/ru/')
    expect(redirectForInvalidLang('subjects', '', 'kk')).toBe('/kk/subjects')
  })

  it('sends anything else to not-found and never copies the raw text', () => {
    for (const raw of ['<script>alert(1)</script>', 'javascript:alert(1)', '%E0%A4%A', '../..']) {
      const target = redirectForInvalidLang('xx', raw, 'en')
      expect(target).toBe(`/en/${NOT_FOUND}`)
      expect(target).not.toContain(raw)
    }
  })

  it('language switch keeps known pages and drops unknown text', () => {
    expect(samePageIn('kk', '/en/subjects')).toBe('/kk/subjects')
    expect(samePageIn('ru', '/en/')).toBe('/ru/')
    expect(samePageIn('ru', '/en/<b>x</b>')).toBe(`/ru/${NOT_FOUND}`)
  })
})
