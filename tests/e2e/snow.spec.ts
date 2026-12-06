import { expect, test, type Page } from '@playwright/test'
import { d, open } from './helpers'

/** Counts canvas draws (clearRect per frame) and flakes drawn (arc calls) from page start. */
async function instrument(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __draws: number; __arcs: number }
    w.__draws = 0
    w.__arcs = 0
    const proto = CanvasRenderingContext2D.prototype
    const clear = proto.clearRect
    const arc = proto.arc
    proto.clearRect = function (...args: Parameters<typeof clear>) {
      w.__draws++
      return clear.apply(this, args)
    }
    proto.arc = function (...args: Parameters<typeof arc>) {
      w.__arcs++
      return arc.apply(this, args)
    }
  })
}

async function measure(page: Page, ms: number) {
  const before = await page.evaluate(() => {
    const w = window as unknown as { __draws: number; __arcs: number }
    return { draws: w.__draws, arcs: w.__arcs }
  })
  await page.waitForTimeout(ms)
  const after = await page.evaluate(() => {
    const w = window as unknown as { __draws: number; __arcs: number }
    return { draws: w.__draws, arcs: w.__arcs }
  })
  const draws = after.draws - before.draws
  return { fps: (draws * 1000) / ms, flakes: draws ? (after.arcs - before.arcs) / draws : 0 }
}

test.describe('T-27 Snow costs little: about 30 fps, fewer flakes on phones, off with Save-Data (review-8)', () => {
  test('desktop: at most ~30 draws per second, 60 flakes', async ({ page }) => {
    await instrument(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    await open(page, 'en')
    const m = await measure(page, 2000)
    expect(m.fps).toBeGreaterThan(15)
    expect(m.fps).toBeLessThanOrEqual(32)
    expect(m.flakes).toBe(60)
  })

  test('phone: 28 flakes', async ({ page }) => {
    await instrument(page)
    await page.setViewportSize({ width: 360, height: 640 })
    await open(page, 'en')
    const m = await measure(page, 1000)
    expect(m.flakes).toBe(28)
    expect(m.fps).toBeLessThanOrEqual(32)
  })

  test('Save-Data: snow is off and nothing is drawn until Start snow', async ({ page }) => {
    await instrument(page)
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'connection', { get: () => ({ saveData: true }) })
      localStorage.setItem('site.snow', 'on')
    })
    await open(page, 'en')
    await expect(page.getByRole('button', { name: d.en['snow.start'] })).toBeVisible()
    expect((await measure(page, 800)).fps).toBe(0)
    await page.getByRole('button', { name: d.en['snow.start'] }).click()
    expect((await measure(page, 800)).fps).toBeGreaterThan(10)
  })
})
