import { expect, test, type Page } from '@playwright/test'
import { LANGS, open } from './helpers'

type Box = { x: number; y: number; width: number; height: number }
const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.width - 1 && b.x < a.x + a.width - 1 && a.y < b.y + b.height - 1 && b.y < a.y + a.height - 1

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(150)
}

/**
 * T-28 (D-1) The desktop header never wraps: the menu is always on one line, and the header is
 * either one row (logo, menu, controls side by side) or two rows (menu on its own row).
 * 1536 px = a 1920 px laptop at 125 % scaling.
 */
test.describe('T-28 Header: menu never wraps, one row or two clean rows (D-1, NFR-01)', () => {
  for (const width of [1024, 1280, 1440, 1536, 1920]) {
    for (const lang of LANGS) {
      test(`${width} px — ${lang}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await open(page, lang)
        await settle(page)
        const header = page.locator('header')
        const layout = await header.getAttribute('data-layout')
        const items = header.locator('nav[aria-label] ul').first().locator('li')
        const tops = await items.evaluateAll((lis) => lis.map((li) => Math.round(li.getBoundingClientRect().top)))
        expect(tops).toHaveLength(7)
        expect(new Set(tops).size, `menu wraps: ${tops.join(',')}`).toBe(1)

        const list = (await header.locator('nav[aria-label] ul').first().boundingBox())!
        const logo = (await header.locator('a').first().boundingBox())!
        const controls = (await header.locator('.ml-auto').first().boundingBox())!
        const head = (await header.boundingBox())!
        expect(overlaps(list, controls), 'menu overlaps controls').toBe(false)
        expect(overlaps(list, logo), 'menu overlaps logo').toBe(false)
        expect(list.x + list.width).toBeLessThanOrEqual(width)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)

        if (layout === 'one-row') {
          const mid = (b: Box) => b.y + b.height / 2
          expect(Math.abs(mid(list) - mid(logo))).toBeLessThan(6)
          expect(Math.abs(mid(controls) - mid(logo))).toBeLessThan(6)
          expect(head.height).toBeLessThanOrEqual(72)
        } else {
          expect(layout).toBe('two-row')
          expect(list.y).toBeGreaterThanOrEqual(logo.y + logo.height - 1)
          expect(head.height).toBeLessThanOrEqual(130)
        }
        // English always fits in one row from 1280 px; it proves the one-row layout is really used
        if (lang === 'en' && width >= 1280) expect(layout).toBe('one-row')
      })
    }
  }
})

test.describe('T-28 Header with wider text (other fonts, browsers or zoom) switches to two rows instead of wrapping (D-1)', () => {
  for (const width of [1440, 1920]) {
    for (const lang of ['kk', 'ru'] as const) {
      test(`${width} px — ${lang}, text 8% wider`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await open(page, lang)
        await settle(page)
        // Wider text, like a fallback font or another engine's rendering (the case reported in D-1)
        await page.evaluate(() =>
          document.querySelectorAll<HTMLElement>('header, header *').forEach((el) => {
            el.style.letterSpacing = '0.08em'
          }),
        )
        await page.waitForTimeout(300)
        const header = page.locator('header')
        const tops = await header
          .locator('nav[aria-label] ul')
          .first()
          .locator('li')
          .evaluateAll((lis) => lis.map((li) => Math.round(li.getBoundingClientRect().top)))
        expect(new Set(tops).size, `menu wraps: ${tops.join(',')}`).toBe(1)
        await expect(header).toHaveAttribute('data-layout', 'two-row')
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      })
    }
  }
})
