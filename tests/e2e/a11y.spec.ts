import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { d, LANGS, open, PAGES } from './helpers'

const ALL_PAGES = [...PAGES, 'not-found'] as const
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

test.describe('T-20 axe-core accessibility scan: every page in every language (NFR-03)', () => {
  test.use({ reducedMotion: 'reduce' })
  for (const lang of LANGS) {
    for (const path of ALL_PAGES) {
      test(`${lang} /${path || 'home'}`, async ({ page }) => {
        await open(page, lang, path)
        const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
        const report = results.violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.length} node(s) — ${v.help}`)
        expect(report, report.join('\n')).toEqual([])
      })
    }
  }
})

test.describe('T-21 html lang, UTF-8 and Kazakh letters rendered with Inter (NFR-03, FR-01)', () => {
  for (const lang of LANGS) {
    test(`document language and encoding — ${lang}`, async ({ page }) => {
      await open(page, lang)
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      expect(await page.evaluate(() => document.characterSet)).toBe('UTF-8')
      await expect(page.locator('meta[charset]')).toHaveAttribute('charset', /utf-8/i)
    })
  }

  test('Kazakh-specific letters are covered by the self-hosted Inter subsets', async ({ page }) => {
    await open(page, 'kk', 'subjects')
    const result = await page.evaluate(async () => {
      const sample = 'әғқңөұүһі ӘҒҚҢӨҰҮҺІ'
      await document.fonts.load('16px "Inter Variable"', sample)
      await document.fonts.ready
      const loaded = [...document.fonts].filter((f) => f.family.includes('Inter') && f.status === 'loaded')
      return {
        covered: document.fonts.check('16px "Inter Variable"', sample),
        ranges: loaded.map((f) => f.unicodeRange),
        bodyFont: getComputedStyle(document.body).fontFamily,
        text: document.body.innerText,
      }
    })
    expect(result.covered).toBe(true)
    expect(result.ranges.join(' ')).toContain('U+460-52F') // Cyrillic Extended (ә ғ қ ң ө ұ ү һ)
    expect(result.ranges.join(' ')).toContain('U+400-45F') // Cyrillic (і)
    expect(result.bodyFont).toContain('Inter Variable')
    for (const ch of ['ә', 'ғ', 'қ', 'ң', 'ө', 'ұ', 'ү', 'і']) expect(result.text).toContain(ch)
    // Text comes through unmangled (no mojibake or replacement characters)
    expect(result.text).toContain(d.kk['subjects.h1'])
    expect(result.text).not.toContain('�')
  })
})

test.describe('T-22 No horizontal scrolling at 360 px (NFR-01)', () => {
  test.use({ viewport: { width: 360, height: 640 } })
  for (const lang of LANGS) {
    test(`all pages — ${lang}`, async ({ page }) => {
      for (const path of ALL_PAGES) {
        await open(page, lang, path)
        const width = await page.evaluate(() => document.documentElement.scrollWidth)
        expect(width, `/${lang}/${path}`).toBeLessThanOrEqual(360)
      }
    })
  }
})
