import { expect, test } from '@playwright/test'
import { d, LANGS, open, PAGE_META, PAGES } from './helpers'

const GITHUB = 'https://github.com/AbildayevTamerlan'
const LINKEDIN = 'https://www.linkedin.com/in/tamerlan-abildayev-ba5273340'

test.describe('T-05 Home first screen on a 360×640 phone (AC-01)', () => {
  test.use({ viewport: { width: 360, height: 640 } })
  for (const lang of LANGS) {
    test(`name, lead and direction visible without scrolling — ${lang}`, async ({ page }) => {
      await open(page, lang)
      await expect(page.locator('main h1')).toHaveText(d[lang]['home.h1'])
      for (const key of ['home.lead', 'home.direction'] as const) {
        const el = page.getByText(d[lang][key], { exact: true })
        const box = await el.boundingBox()
        expect(box, key).not.toBeNull()
        expect(box!.y + box!.height, key).toBeLessThanOrEqual(640)
      }
    })
  }
})

test('T-06 Home language selector: three languages, each in its own language (AC-02)', async ({ page }) => {
  await page.goto('/#/')
  await page.locator('main h1').waitFor()
  const selector = page.locator('section[aria-labelledby="lang-heading"]')
  for (const lang of LANGS) {
    const link = selector.getByRole('link', { name: d[lang][`lang.${lang}`], exact: true })
    await expect(link).toHaveAttribute('lang', lang)
    await expect(link).toHaveAttribute('hreflang', lang)
  }
  await expect(selector.locator('[aria-current="true"]')).toHaveCount(1)
  await selector.getByRole('link', { name: 'Русский' }).click()
  await expect(page).toHaveURL(/#\/ru\/$/)
  await expect(page.locator('main h1')).toHaveText(d.ru['home.h1'])
})

test.describe('T-07 Language switch keeps the page, keeps focus and announces the language (AC-03)', () => {
  test('header switch: same page, address updated, focus stays on the switch, language announced', async ({ page }) => {
    await open(page, 'ru', 'education')
    const switcher = page.getByRole('navigation', { name: d.ru['lang.label'] })
    // Each link in the switch points to the same page in another language
    for (const lang of LANGS) {
      await expect(switcher.locator(`a[hreflang="${lang}"]`)).toHaveAttribute('href', `#/${lang}/education`)
    }
    await switcher.locator('a[hreflang="en"]').focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#\/en\/education$/)
    await expect(page.locator('main h1')).toHaveText(d.en['edu.h1'])
    const enLink = page.getByRole('navigation', { name: d.en['lang.label'] }).locator('a[hreflang="en"]')
    await expect(enLink).toBeFocused()
    await expect(enLink).toHaveAttribute('aria-current', 'true')
    await expect(page.locator('#lang-status')).toHaveText('English')
    await expect(page.locator('#lang-status')).toHaveAttribute('aria-live', 'polite')
    // Switching again announces the next language, still without moving focus
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#\/ru\/education$/)
    await expect(page.locator('#lang-status')).toHaveText('Русский')
    await expect(page.locator('main h1')).not.toBeFocused()
  })

  test('Home selector: focus stays on the chosen language', async ({ page }) => {
    await open(page, 'en')
    await page.locator('section[aria-labelledby="lang-heading"]').getByRole('link', { name: 'Қазақша' }).click()
    await expect(page).toHaveURL(/#\/kk\/$/)
    await expect(page.locator('section[aria-labelledby="lang-heading"] a[hreflang="kk"]')).toBeFocused()
    await expect(page.locator('#lang-status')).toHaveText('Қазақша')
  })

  test('page navigation still moves focus to the page heading', async ({ page }) => {
    await open(page, 'kk')
    await page.getByRole('navigation', { name: d.kk['nav.label'] }).first().getByRole('link', { name: d.kk['nav.plans'] }).click()
    await expect(page.locator('main h1')).toHaveText(d.kk['plans.h1'])
    await expect(page.locator('main h1')).toBeFocused()
    await expect(page.locator('#lang-status')).toHaveText('')
  })
})

test.describe('T-08 html lang, title and meta description per page and language (AC-04)', () => {
  for (const lang of LANGS) {
    test(`all pages — ${lang}`, async ({ page }) => {
      for (const path of PAGES) {
        await open(page, lang, path)
        const meta = PAGE_META[path]
        await expect(page.locator('html')).toHaveAttribute('lang', lang)
        await expect(page).toHaveTitle(d[lang][`meta.${meta}.title`])
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
          'content',
          d[lang][`meta.${meta}.description`],
        )
      }
    })
  }

  test('the chosen language is saved and reused at the root address', async ({ page }) => {
    await open(page, 'kk', 'plans')
    expect(await page.evaluate(() => localStorage.getItem('site.lang'))).toBe('kk')
    await page.goto('/#/')
    await expect(page).toHaveURL(/#\/kk\/$/)
  })
})

test.describe('T-09 Education content (AC-05)', () => {
  for (const lang of LANGS) {
    test(`KBTU, military department, lyceum, languages — ${lang}`, async ({ page }) => {
      await open(page, lang, 'education')
      const main = page.locator('main')
      for (const key of [
        'edu.kbtu.title', 'edu.kbtu.text', 'edu.military.title', 'edu.military.text',
        'edu.lyceum.title', 'edu.lyceum.text', 'edu.languages.text',
      ] as const) {
        await expect(main.getByText(d[lang][key], { exact: true })).toBeVisible()
      }
      // The cycle abbreviation is localized: ACCS (en), АСУВ (ru), ӘБАЖ (kk)
      if (lang !== 'ru') await expect(main).not.toContainText('АСУВ')
      await main.getByRole('link', { name: d[lang]['edu.kbtu.link'] }).click()
      await expect(page).toHaveURL(new RegExp(`#/${lang}/subjects$`))
    })
  }
})

test.describe('T-10 Subjects: 33 subjects, descriptions, status filter and live count (AC-06, AC-07, AC-08)', () => {
  test('desktop radio filter', async ({ page }) => {
    await open(page, 'en', 'subjects')
    const cards = page.locator('main li.card')
    const live = page.locator('main [aria-live="polite"]')
    await expect(cards).toHaveCount(33)
    await expect(page.locator('main section h2')).toHaveCount(5)
    await expect(live).toHaveText('Subjects shown: 33')
    await expect(cards.filter({ hasText: 'CSCI1103' })).toContainText(d.en['desc.CSCI1103'])
    const cases = [
      ['Completed', 21, 5],
      ['In progress', 6, 4],
      ['Planned', 6, 3],
    ] as const
    for (const [label, count, groups] of cases) {
      await page.locator('fieldset label').filter({ hasText: label }).click()
      await expect(cards).toHaveCount(count)
      await expect(live).toHaveText(`Subjects shown: ${count}`)
      await expect(page.locator('main section h2')).toHaveCount(groups)
    }
    await expect(page.locator('main')).not.toContainText(/semester|grade|GPA|retake/i)
  })

  test('phone select filter in Kazakh', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 })
    await open(page, 'kk', 'subjects')
    await expect(page.locator('fieldset')).toBeHidden()
    await page.locator('main select').selectOption('planned')
    await expect(page.locator('main li.card')).toHaveCount(6)
    await expect(page.locator('main [aria-live="polite"]')).toHaveText(d.kk['subjects.count'].replace('{n}', '6'))
  })

  for (const lang of LANGS) {
    test(`names and descriptions in the page language — ${lang}`, async ({ page }) => {
      await open(page, lang, 'subjects')
      await expect(page.locator('main')).toContainText(d[lang]['desc.CSCI2105'])
      await expect(page.locator('main')).toContainText(d[lang]['group.humanities'])
    })
  }
})

test.describe('T-11 Activities: only the real achievement (AC-09)', () => {
  for (const lang of LANGS) {
    test(`football is the only achievement — ${lang}`, async ({ page }) => {
      await open(page, lang, 'activities')
      const achievements = page.locator('section[aria-labelledby="achievements"]')
      await expect(achievements).toContainText(d[lang]['act.achievements.football'])
      await expect(achievements).not.toContainText(/Satbayev|olympiad|hackathon|олимпиад|хакатон/i)
      await expect(page.locator('section[aria-labelledby="extra"]')).toContainText(d[lang]['act.extra.military'])
      // No ages or years for football (privacy: they would hint at the birth year)
      await expect(page.locator('main')).not.toContainText(/\b11\s*(–|-|to|до)\s*16\b/)
    })
  }
})

test.describe('T-12 Projects: tracks, statuses, skills, GitHub (AC-10)', () => {
  for (const lang of LANGS) {
    test(`content — ${lang}`, async ({ page }) => {
      await open(page, lang, 'projects')
      const main = page.locator('main')
      for (const key of ['proj.track.self.title', 'proj.track.ai.title', 'proj.tests.title', 'proj.reader.title'] as const) {
        await expect(main).toContainText(d[lang][key])
      }
      const tests = main.locator('li.card').filter({ hasText: d[lang]['proj.tests.title'] })
      await expect(tests).toContainText(d[lang]['proj.status.inProgress'])
      const reader = main.locator('li.card').filter({ hasText: d[lang]['proj.reader.title'] })
      await expect(reader).toContainText(d[lang]['proj.status.planned'])
      for (const key of ['proj.skills.python', 'proj.skills.cpp', 'proj.skills.java', 'proj.skills.web'] as const) {
        await expect(main.getByText(d[lang][key], { exact: true })).toBeVisible()
      }
      await expect(main.locator(`a[href="${GITHUB}"]`)).toHaveCount(1)
      await expect(main).not.toContainText(/This website|Этот сайт|Осы сайт/)
    })
  }
})

test.describe('T-13 External links open safely in a new tab (AC-11)', () => {
  for (const lang of LANGS) {
    test(`all external links — ${lang}`, async ({ page }) => {
      for (const path of ['', 'projects', 'contact']) {
        await open(page, lang, path)
        const links = page.locator('a[target="_blank"]')
        expect(await links.count()).toBeGreaterThan(0)
        for (const link of await links.all()) {
          await expect(link).toHaveAttribute('rel', /noopener/)
          await expect(link).toHaveAttribute('rel', /noreferrer/)
          await expect(link).toContainText(d[lang]['link.newTab'])
          expect([GITHUB, LINKEDIN]).toContain(await link.getAttribute('href'))
        }
      }
    })
  }
})

test.describe('T-14 Privacy statement and footer Privacy link (AC-12)', () => {
  for (const lang of LANGS) {
    test(`statement and link — ${lang}`, async ({ page }) => {
      await open(page, lang, 'plans')
      await page.locator('footer').getByRole('link', { name: d[lang]['footer.privacy'] }).click()
      await expect(page).toHaveURL(new RegExp(`#/${lang}/contact$`))
      const heading = page.locator('#privacy')
      await expect(heading).toBeFocused()
      await expect(heading).toBeInViewport()
      for (const key of ['privacy.p1', 'privacy.p2', 'privacy.p3'] as const) {
        await expect(page.locator('main')).toContainText(d[lang][key])
      }
      await expect(page.locator('main')).toContainText('__test')
    })
  }
})

test.describe('T-33 Third-party licences are shipped and linked from the privacy section (review-3)', () => {
  for (const lang of LANGS) {
    test(`link and file — ${lang}`, async ({ page, request }) => {
      await open(page, lang, 'contact')
      const link = page.locator('section[aria-labelledby="privacy"]').getByRole('link', { name: d[lang]['privacy.licenses'] })
      await expect(link).toHaveAttribute('href', './third-party-licenses.txt')
      const res = await request.get(new URL('third-party-licenses.txt', page.url()).href)
      expect(res.status()).toBe(200)
      const text = await res.text()
      for (const needle of ['react 19.', 'react-router 7.', 'lucide-react', 'ISC License', 'SIL OPEN FONT LICENSE', 'MIT License']) {
        expect(text).toContain(needle)
      }
      expect(/[\u0080-\uffff]/.test(text)).toBe(false) // ASCII only: safe without a charset header
    })
  }
})

test.describe('T-15 Keyboard use: skip link, visible focus, mobile menu (AC-13)', () => {
  test('skip link is the first stop and moves focus to main', async ({ page }) => {
    await open(page, 'en')
    await page.reload()
    await page.locator('main h1').waitFor()
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: d.en['a11y.skip'] })
    await expect(skip).toBeFocused()
    const box = await skip.boundingBox()
    expect(box!.width).toBeGreaterThan(40) // visible on focus, not the 1px sr-only box
    await page.keyboard.press('Enter')
    await expect(page.locator('main#main')).toBeFocused()
  })

  test('focused links show a 2px amber outline', async ({ page }) => {
    await open(page, 'en')
    const link = page.locator('header nav a').nth(1)
    await link.focus()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Tab')
    await page.waitForTimeout(400) // outline-color fades in with the 150 ms colour transition
    const outline = await link.evaluate((el) => {
      const s = getComputedStyle(el)
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth), color: s.outlineColor }
    })
    expect(outline.style).toBe('solid')
    expect(outline.width).toBeGreaterThanOrEqual(2)
    expect(outline.color).toBe('rgb(245, 181, 68)')
  })

  test('mobile menu opens with Enter and Space, closes with Escape', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 })
    await open(page, 'ru')
    const button = page.getByRole('button', { name: d.ru['menu.open'] })
    await button.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('button[aria-expanded="true"]')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(page.locator('button[aria-expanded="false"]')).toBeFocused()
    await page.keyboard.press('Space')
    await expect(page.locator('button[aria-expanded="true"]')).toHaveCount(1)
    await page.getByRole('navigation', { name: d.ru['nav.label'] }).getByRole('link', { name: d.ru['nav.plans'] }).click()
    await expect(page).toHaveURL(/#\/ru\/plans$/)
    await expect(page.locator('button[aria-expanded="false"]')).toHaveCount(1)
  })
})

const canvasPainted = (c: HTMLCanvasElement) => {
  const data = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
  for (let i = 3; i < data.length; i += 4) if (data[i] !== 0) return true
  return false
}

test.describe('T-16 Reduced motion: snow off, animations stopped (AC-14)', () => {
  test.use({ reducedMotion: 'reduce' })
  test('snow off by default', async ({ page }) => {
    await open(page, 'en')
    await expect(page.getByRole('button', { name: d.en['snow.start'] })).toBeVisible()
    expect(await page.locator('canvas').evaluate(canvasPainted)).toBe(false)
    const twinkle = await page.locator('.light-twinkle').first().evaluate((el) => getComputedStyle(el).animationDuration)
    expect(parseFloat(twinkle)).toBeLessThan(0.01)
  })

  test('a "snow on" saved on an earlier visit is ignored; only Start snow in this visit turns it on', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('site.snow', 'on'))
    await open(page, 'en')
    await expect(page.getByRole('button', { name: d.en['snow.start'] })).toBeVisible()
    await page.waitForTimeout(300)
    expect(await page.locator('canvas').evaluate(canvasPainted)).toBe(false)
    await page.getByRole('button', { name: d.en['snow.start'] }).click()
    await expect(page.getByRole('button', { name: d.en['snow.pause'] })).toBeVisible()
    await page.waitForTimeout(300)
    expect(await page.locator('canvas').evaluate(canvasPainted)).toBe(true)
    await page.reload() // a new visit: reduced motion wins again
    await expect(page.getByRole('button', { name: d.en['snow.start'] })).toBeVisible()
  })
})

test('T-17 Without reduced motion a saved "snow on" is respected (AC-15)', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('site.snow', 'on'))
  await open(page, 'en')
  await expect(page.getByRole('button', { name: d.en['snow.pause'] })).toBeVisible()
})

test('T-17 Snow pause is remembered across pages and visits (AC-15)', async ({ page }) => {
  await open(page, 'en')
  await page.getByRole('button', { name: d.en['snow.pause'] }).click()
  await expect(page.getByRole('button', { name: d.en['snow.start'] })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('site.snow'))).toBe('off')
  await page.getByRole('navigation', { name: d.en['nav.label'] }).getByRole('link', { name: 'Projects' }).click()
  await expect(page.getByRole('button', { name: d.en['snow.start'] })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', { name: d.en['snow.start'] })).toBeVisible()
})

test.describe('T-19 Plans: path and planned courses (AC-17)', () => {
  for (const lang of LANGS) {
    test(`content in order — ${lang}`, async ({ page }) => {
      await open(page, lang, 'plans')
      await expect(page.locator('main ol li')).toHaveText([d[lang]['plans.now'], d[lang]['plans.next'], d[lang]['plans.study']])
      await expect(page.locator('main')).toContainText(d[lang]['plans.courses'])
    })
  }
})
