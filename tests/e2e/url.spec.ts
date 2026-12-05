import { expect, test } from '@playwright/test'
import { d, watchErrors } from './helpers'

/**
 * T-18 The address is the only user input. Unknown or hostile values must land on a real page,
 * never crash, never run script and never appear in the page text. (AC-16, FR-14)
 */
const CASES: { input: string; url: RegExp; h1: string }[] = [
  { input: '#/en/nowhere', url: /#\/en\/nowhere$/, h1: d.en['notFound.h1'] },
  { input: '#/kk/nowhere', url: /#\/kk\/nowhere$/, h1: d.kk['notFound.h1'] },
  { input: '#/xx/plans', url: /#\/en\/plans$/, h1: d.en['plans.h1'] },
  { input: '#/EN/plans', url: /#\/en\/plans$/, h1: d.en['plans.h1'] },
  { input: '#/ru/SUBJECTS', url: /#\/ru\/SUBJECTS$/, h1: d.ru['subjects.h1'] },
  { input: '#/subjects', url: /#\/en\/subjects$/, h1: d.en['subjects.h1'] },
  { input: '#/xx/<img src=x onerror=alert(1)>', url: /#\/en\/not-found$/, h1: d.en['notFound.h1'] },
  { input: '#/javascript:alert(1)', url: /#\/en\/$/, h1: d.en['home.h1'] },
  { input: '#/kk/%3Cscript%3Ealert(1)%3C%2Fscript%3E', url: /#\/kk\//, h1: d.kk['notFound.h1'] },
  { input: '#/en/%E0%A4%A', url: /#\/en\//, h1: d.en['notFound.h1'] },
  { input: '#/../../etc/passwd', url: /#\/en\/not-found$/, h1: d.en['notFound.h1'] },
  { input: '#/en/subjects/extra', url: /#\/en\/subjects\/extra$/, h1: d.en['notFound.h1'] },
  { input: '#//', url: /#\/en\/$/, h1: d.en['home.h1'] },
  { input: `#/${'a'.repeat(3000)}`, url: /#\/en\/$/, h1: d.en['home.h1'] },
]

const RAW = /<img|onerror|<script|javascript:|passwd|aaaaaaaaaa|%3C/i

test.describe('T-18 URL validation in the browser (AC-16)', () => {
  test.use({ locale: 'en-US' })
  for (const c of CASES) {
    test(`${c.input.slice(0, 48)}`, async ({ page }) => {
      const errors = watchErrors(page)
      await page.goto(`/${c.input}`)
      await expect(page.locator('main h1')).toHaveText(c.h1)
      await expect(page).toHaveURL(c.url)
      expect(await page.locator('body').innerText()).not.toMatch(RAW)
      // The language switch never carries the raw text either
      for (const href of await page.locator('header a[hreflang]').evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''))) {
        expect(href).not.toMatch(RAW)
      }
      expect(errors).toEqual([])
    })
  }
})
