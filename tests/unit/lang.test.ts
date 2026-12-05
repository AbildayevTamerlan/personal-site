import { afterEach, describe, expect, it, vi } from 'vitest'
import { format, isLang, readStoredLang, resolveLang, storeLang } from '../../src/i18n'

function fakeBrowser(stored: Record<string, string>, languages: string[], storageThrows = false) {
  const store = { ...stored }
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => {
        if (storageThrows) throw new Error('blocked')
        return k in store ? store[k] : null
      },
      setItem: (k: string, v: string) => {
        if (storageThrows) throw new Error('blocked')
        store[k] = v
      },
    },
  })
  vi.stubGlobal('navigator', { languages, language: languages[0] ?? '' })
  return store
}

afterEach(() => vi.unstubAllGlobals())

describe('T-04 language resolution and storage (AC-02, AC-04)', () => {
  it('validates language codes strictly', () => {
    expect(['kk', 'ru', 'en'].every(isLang)).toBe(true)
    for (const bad of ['EN', 'de', '', ' en', 'en-US', null, undefined]) expect(isLang(bad)).toBe(false)
  })

  it('order: saved language → first browser language that is kk or ru → English', () => {
    fakeBrowser({ 'site.lang': 'kk' }, ['ru-RU'])
    expect(resolveLang()).toBe('kk')
    fakeBrowser({}, ['de-DE', 'ru-KZ', 'kk-KZ'])
    expect(resolveLang()).toBe('ru')
    fakeBrowser({}, ['kk'])
    expect(resolveLang()).toBe('kk')
    fakeBrowser({}, ['de-DE', 'fr'])
    expect(resolveLang()).toBe('en')
  })

  it('ignores a tampered saved value', () => {
    fakeBrowser({ 'site.lang': '<script>' }, ['fr'])
    expect(readStoredLang()).toBeNull()
    expect(resolveLang()).toBe('en')
  })

  it('works when storage is blocked', () => {
    fakeBrowser({}, ['ru'], true)
    expect(() => storeLang('kk')).not.toThrow()
    expect(resolveLang()).toBe('ru')
  })

  it('saves the chosen language under site.lang', () => {
    const store = fakeBrowser({}, ['en'])
    storeLang('ru')
    expect(store['site.lang']).toBe('ru')
  })

  it('fills placeholders and leaves unknown ones untouched', () => {
    expect(format('Subjects shown: {n}', { n: 21 })).toBe('Subjects shown: 21')
    expect(format('{x} and {n}', { n: 1 })).toBe('{x} and 1')
  })
})
