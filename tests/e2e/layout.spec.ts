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
      test(`${width} px — ${lang}, letter-spacing +0.08 em`, async ({ page }) => {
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

/** Every element with an amber fill, with its own and its descendants' text-shadow values. */
async function amberShadows(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('body *')]
      .filter((el) => getComputedStyle(el).backgroundColor === 'rgb(245, 181, 68)' && el.getClientRects().length > 0)
      .map((el) => ({
        text: (el.textContent ?? '').trim().slice(0, 24),
        shadows: [el, ...el.querySelectorAll<HTMLElement>('*')]
          .map((n) => [n.tagName, getComputedStyle(n).textShadow].join(' '))
          .filter((s) => !s.endsWith(' none')),
      })),
  )
}

/**
 * T-29 (D-2) No text halo on amber fills: the active language buttons, the selected filter and the
 * focused skip link have dark text on amber, where the dark halo used over the scene looks smudged.
 */
test.describe('T-29 No text halo on amber buttons (D-2)', () => {
  for (const width of [1440, 360]) {
    for (const lang of LANGS) {
      test(`${width} px — ${lang}: all pages, every filter state`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        const PAGES_TO_CHECK = ['', 'education', 'subjects', 'activities', 'projects', 'plans', 'contact']
        let checked = 0
        for (const path of PAGES_TO_CHECK) {
          await open(page, lang, path)
          for (const el of await amberShadows(page)) {
            expect(el.shadows, `halo on "${el.text}" (/${lang}/${path})`).toEqual([])
            checked++
          }
        }
        if (width >= 768) {
          // Selected filter pill: each option in turn
          await open(page, lang, 'subjects')
          for (const label of await page.locator('fieldset label').all()) {
            await label.click()
            for (const el of await amberShadows(page)) {
              expect(el.shadows, `halo on "${el.text}" (filter)`).toEqual([])
              checked++
            }
          }
        }
        // Home selector: measured immediately after switching, while the old button fades out
        await open(page, lang)
        for (const other of LANGS.filter((l) => l !== lang)) {
          await page.locator(`section[aria-labelledby="lang-heading"] a[hreflang="${other}"]`).click()
          for (const el of await amberShadows(page)) {
            expect(el.shadows, `halo on "${el.text}" (switching)`).toEqual([])
            checked++
          }
        }
        // Focused skip link
        await open(page, lang)
        await page.reload()
        await page.locator('main h1').waitFor()
        await page.keyboard.press('Tab')
        for (const el of await amberShadows(page)) expect(el.shadows, `halo on "${el.text}"`).toEqual([])
        // Home language selector + header switch must have been among the checked elements
        expect(checked).toBeGreaterThanOrEqual(7)
      })
    }
  }
})

/** Alpha of each element's computed background colour (1 = solid, 0 = transparent). */
const alphas = (locator: import('@playwright/test').Locator) =>
  locator.evaluateAll((els) =>
    els.map((el) => {
      const m = getComputedStyle(el).backgroundColor.match(/rgba?\(([^)]+)\)/)
      const parts = m ? m[1].split(/[\s,/]+/).filter(Boolean) : []
      return parts.length === 4 ? parseFloat(parts[3]) : parts.length === 3 ? 1 : 0
    }),
  )

/** T-30 (D-3) Buttons and chips that sit directly on the landscape have a solid background. */
test.describe('T-30 Solid backgrounds on the language buttons and chips (D-3)', () => {
  for (const lang of LANGS) {
    test(`Home language buttons and Activities chips — ${lang}`, async ({ page }) => {
      await open(page, lang)
      const buttons = page.locator('section[aria-labelledby="lang-heading"] a')
      await expect(buttons).toHaveCount(3)
      expect(await alphas(buttons)).toEqual([1, 1, 1])
      await open(page, lang, 'activities')
      const chips = page.locator('section[aria-labelledby="hobbies"] li')
      await expect(chips).toHaveCount(4)
      expect(await alphas(chips)).toEqual([1, 1, 1, 1])
    })
  }
})

/**
 * T-31 (D-4, D-6) On the first screen of Home, the highest visible ridge point stays below the hero
 * text, on phones, portrait and landscape tablets and laptops (1536×730 = 1920 px at 125 %), and
 * peaks are not cropped. Where there is no room (landscape phones, short desktop windows) no ridge
 * is shown at all, only the low city-lights strip. Tall screens still get the full-size mountains.
 */
const HERO_SIZES: [number, number][] = [
  [360, 640], [390, 844], [768, 1024], [820, 1180], [834, 1194], [1024, 768], [1024, 1366],
  [1180, 820], [1366, 1024], [1280, 720], [1536, 730], [1440, 900], [1920, 1080],
  // D-6: short viewports — landscape phones and desktops with DevTools open
  [844, 390], [740, 360], [1920, 600], [1366, 600],
]
test.describe('T-31 Mountains stay below the Home hero text (D-4, D-6)', () => {
  test.use({ reducedMotion: 'reduce' })
  for (const [width, height] of HERO_SIZES) {
    test(`${width}×${height} — kk, ru, en`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      for (const lang of LANGS) {
        await open(page, lang)
        await settle(page)
        const m = await page.evaluate(() => {
          const ps = document.querySelectorAll('main section')[0].querySelectorAll('p')
          const visible = (sel: string) =>
            [...document.querySelectorAll(sel)].filter((c) => {
              const r = c.getBoundingClientRect()
              return r.width > 0 && r.height > 0 && r.right > 0 && r.left < window.innerWidth
            })
          // Highest visible ridge point over every copy of the range that is on screen
          const copies = visible('svg[data-range="ridges"]')
          const lights = visible('svg[data-range="lights"]')
          return {
            heroBottom: ps[ps.length - 1].getBoundingClientRect().bottom,
            ridges: copies.length,
            ridgeTop: copies.length ? Math.min(...copies.map((c) => c.querySelector('path')!.getBoundingClientRect().top)) : Infinity,
            sceneTop: copies.length ? copies[0].getBoundingClientRect().top : Infinity,
            scene: copies.length ? copies[0].getBoundingClientRect().height : 0,
            lights: lights.length,
            lightsTop: lights.length ? Math.min(...lights.map((c) => c.getBoundingClientRect().top)) : Infinity,
            viewport: window.innerHeight,
          }
        })
        // Exactly one of the two is shown
        expect(m.ridges > 0 !== m.lights > 0, `${lang}: ridges ${m.ridges}, lights ${m.lights}`).toBe(true)
        if (m.ridges) {
          expect(m.ridgeTop - m.heroBottom, `${lang}: ridge ${m.ridgeTop}, hero ends ${m.heroBottom}`).toBeGreaterThanOrEqual(8)
          // Peaks are never cropped: the top of the highest ridge is inside the scene, not cut at its edge
          expect(m.ridgeTop - m.sceneTop, `${lang}: peaks cropped`).toBeGreaterThan(1)
        } else {
          // Lights-only strip: low, at the bottom edge
          expect(m.viewport - m.lightsTop, `${lang}: lights strip too tall`).toBeLessThanOrEqual(40)
        }
        if (width >= 1366 && height >= 1024) expect(m.scene).toBeGreaterThanOrEqual(300)
        if (height <= 600) expect(m.ridges, `${lang}: ridges shown on a ${height} px tall viewport`).toBe(0)
      }
    })
  }
})

/**
 * T-32 (D-5) The footer is the last thing on every page: scrolled to the end, its bottom edge is the
 * bottom of the page, nothing visible follows it, and the last content ends above the mountains.
 */
test.describe('T-32 Footer is the last element; no empty landscape after it (D-5)', () => {
  test.use({ reducedMotion: 'reduce' })
  for (const [width, height] of [[1440, 900], [1024, 768], [360, 640]] as [number, number][]) {
    test(`${width}×${height} — all pages in kk, ru, en`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      for (const lang of LANGS) {
        for (const path of ['', 'education', 'subjects', 'activities', 'projects', 'plans', 'contact', 'not-found']) {
          await open(page, lang, path)
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
          await page.waitForTimeout(80)
          const m = await page.evaluate(() => {
            const footer = document.querySelector('footer')!
            const f = footer.getBoundingClientRect()
            let after = 0
            for (let el = footer.nextElementSibling; el; el = el.nextElementSibling) {
              const r = el.getBoundingClientRect()
              if (r.width > 1 && r.height > 1) after++
            }
            const content = document.querySelector('main > div')!.getBoundingClientRect().bottom - 64 // minus pb-16
            const copies = [...document.querySelectorAll('svg[data-range]')].filter((c) => {
              const r = c.getBoundingClientRect()
              return r.width > 0 && r.right > 0 && r.left < window.innerWidth
            })
            const ridge = Math.min(...copies.map((c) => c.querySelector('path')!.getBoundingClientRect().top))
            return {
              gapBelowFooter: document.documentElement.scrollHeight - (window.scrollY + f.bottom),
              footerBottom: f.bottom,
              viewport: window.innerHeight,
              after,
              contentAboveRidge: ridge - content,
            }
          })
          const where = `/${lang}/${path}`
          expect(Math.abs(m.gapBelowFooter), `${where}: page continues ${m.gapBelowFooter}px below the footer`).toBeLessThanOrEqual(1)
          expect(Math.abs(m.footerBottom - m.viewport), `${where}: footer not at the bottom`).toBeLessThanOrEqual(1)
          expect(m.after, `${where}: visible elements after the footer`).toBe(0)
          expect(m.contentAboveRidge, `${where}: last content runs into the mountains`).toBeGreaterThanOrEqual(0)
        }
      }
    })
  }
})
