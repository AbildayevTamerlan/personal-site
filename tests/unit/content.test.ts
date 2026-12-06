import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { GROUPS, subjects } from '../../src/data/subjects'
import { dictionaries, LANGS, type MessageKey } from '../../src/i18n'

/**
 * T-26 The site shows exactly the reviewed content (review-5, NFR-09).
 * content/site-content.txt and content/subjects.md are the owner-reviewed sources; every string and
 * every subject in the code must match them character for character, with nothing missing or extra.
 */

const siteContent = readFileSync('content/site-content.txt', 'utf8')
const subjectsMd = readFileSync('content/subjects.md', 'utf8')

function parseSiteContent() {
  const rows = new Map<string, { en: string; ru: string; kk: string }>()
  for (const line of siteContent.split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue
    const cells = line.split(' | ')
    if (cells.length !== 4) throw new Error(`bad line (expected 4 cells): ${line}`)
    const [key, en, ru, kk] = cells
    if (rows.has(key)) throw new Error(`duplicate key: ${key}`)
    rows.set(key, { en, ru, kk })
  }
  return rows
}

const STATUS = { Completed: 'completed', 'In progress': 'inProgress', Planned: 'planned' } as const

function parseSubjectsMd() {
  const out: { group: string; code: string | null; en: string; ru: string; kk: string; status: string }[] = []
  let heading = ''
  for (const line of subjectsMd.split('\n')) {
    if (line.startsWith('## ')) heading = line.slice(3).trim()
    if (!line.startsWith('| ') || line.startsWith('| Code') || line.startsWith('|---')) continue
    const [code, en, ru, kk, status] = line.split('|').slice(1, -1).map((c) => c.trim())
    out.push({ group: heading, code: code === '—' ? null : code, en, ru, kk, status })
  }
  return out
}

describe('T-26 Content in the code matches the reviewed sources exactly (review-5, NFR-09)', () => {
  const source = parseSiteContent()

  it('every key in content/site-content.txt exists in the dictionaries, and no extra keys', () => {
    expect([...source.keys()].sort()).toEqual(Object.keys(dictionaries.en).sort())
  })

  it('every string matches character for character in kk, ru and en', () => {
    for (const [key, row] of source) {
      for (const lang of LANGS) {
        expect(dictionaries[lang][key as MessageKey], `${lang}:${key}`).toBe(row[lang])
      }
    }
  })

  it('every subject matches content/subjects.md: order, group, code, names and status', () => {
    const md = parseSubjectsMd()
    expect(md).toHaveLength(33)
    expect(subjects).toHaveLength(md.length)
    md.forEach((row, i) => {
      const s = subjects[i]
      const where = `row ${i + 1} (${row.en})`
      // The md section headings are the English group names shown on the site
      expect(dictionaries.en[`group.${s.group}`], where).toBe(row.group)
      expect(s.code, where).toBe(row.code)
      expect(s.name.en, where).toBe(row.en)
      expect(s.name.ru, where).toBe(row.ru)
      expect(s.name.kk, where).toBe(row.kk)
      expect(s.status, where).toBe(STATUS[row.status as keyof typeof STATUS])
    })
  })

  it('groups appear in the same order as the md sections', () => {
    const headings = [...subjectsMd.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim())
    expect(headings).toEqual(GROUPS.map((g) => dictionaries.en[`group.${g}`]))
  })

  it('a subject has a description exactly when content defines desc.<code>', () => {
    for (const s of subjects) {
      const expected = s.code && source.has(`desc.${s.code}`) ? `desc.${s.code}` : undefined
      expect(s.descKey, s.name.en).toBe(expected)
    }
  })
})
