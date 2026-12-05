import { describe, expect, it } from 'vitest'
import { dictionaries, LANGS } from '../../src/i18n'

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

describe('T-01 i18n key parity and completeness (AC-04, FR-01, NFR-07)', () => {
  const en = dictionaries.en
  const enKeys = Object.keys(en).sort()

  it('kk, ru and en have exactly the same keys', () => {
    for (const lang of LANGS) expect(Object.keys(dictionaries[lang]).sort()).toEqual(enKeys)
  })

  it('no value is empty or padded with spaces', () => {
    for (const lang of LANGS) {
      for (const [key, value] of Object.entries(dictionaries[lang])) {
        expect(value.trim(), `${lang}:${key}`).not.toBe('')
        expect(value, `${lang}:${key}`).toBe(value.trim())
      }
    }
  })

  it('placeholders such as {n} match in every language', () => {
    for (const key of enKeys) {
      const expected = placeholders(en[key as keyof typeof en])
      for (const lang of LANGS) {
        expect(placeholders(dictionaries[lang][key as keyof typeof en]), `${lang}:${key}`).toEqual(expected)
      }
    }
  })

  it('every page has a title and description in every language', () => {
    for (const page of ['home', 'education', 'subjects', 'activities', 'projects', 'plans', 'contact']) {
      expect(enKeys).toContain(`meta.${page}.title`)
      expect(enKeys).toContain(`meta.${page}.description`)
    }
    expect(enKeys).toContain('meta.notFound.title')
  })

  it('Kazakh text actually uses Kazakh letters, and Russian text is not English', () => {
    const kk = Object.values(dictionaries.kk).join(' ')
    for (const ch of ['ә', 'ғ', 'қ', 'ң', 'ө', 'ұ', 'ү', 'і']) expect(kk).toContain(ch)
    expect(dictionaries.ru['nav.home']).not.toBe(dictionaries.en['nav.home'])
  })

  it('contains no review markers or placeholder text', () => {
    for (const lang of LANGS) {
      const all = Object.values(dictionaries[lang]).join('\n')
      expect(all).not.toMatch(/\bTODO\b|\bTBD\b|lorem ipsum|\(AI\)|\bFIXME\b/i)
    }
  })
})
