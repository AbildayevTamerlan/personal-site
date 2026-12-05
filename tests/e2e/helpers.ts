import type { Page } from '@playwright/test'
import { dictionaries, type Lang } from '../../src/i18n'

export const LANGS: Lang[] = ['kk', 'ru', 'en']
/** '' is Home. */
export const PAGES = ['', 'education', 'subjects', 'activities', 'projects', 'plans', 'contact'] as const
export const d = dictionaries

export const PAGE_META = {
  '': 'home',
  education: 'education',
  subjects: 'subjects',
  activities: 'activities',
  projects: 'projects',
  plans: 'plans',
  contact: 'contact',
} as const

/** Open #/lang/path and wait until the page's h1 is rendered. */
export async function open(page: Page, lang: Lang, path = '') {
  await page.goto(`/#/${lang}/${path}`)
  await page.locator('main h1').waitFor()
}

/** Collects uncaught page errors and dialogs (an alert would mean injected script ran). */
export function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('dialog', async (dlg) => {
    errors.push(`dialog: ${dlg.message()}`)
    await dlg.dismiss()
  })
  return errors
}
