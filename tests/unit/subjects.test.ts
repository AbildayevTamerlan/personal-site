import { describe, expect, it } from 'vitest'
import { GROUPS, subjects } from '../../src/data/subjects'
import { dictionaries, LANGS } from '../../src/i18n'

describe('T-02 subjects data integrity and privacy (AC-06, AC-07, NFR-09)', () => {
  it('has 33 subjects: 21 completed, 6 in progress, 6 planned', () => {
    expect(subjects).toHaveLength(33)
    const count = (s: string) => subjects.filter((x) => x.status === s).length
    expect([count('completed'), count('inProgress'), count('planned')]).toEqual([21, 6, 6])
  })

  it('uses the five groups in source order, each subject once', () => {
    expect(GROUPS).toEqual(['programming', 'systems', 'math', 'languages', 'humanities'])
    const order = subjects.map((s) => GROUPS.indexOf(s.group))
    expect(order).toEqual([...order].sort((a, b) => a - b))
    const ids = subjects.map((s) => s.code ?? s.name.en)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('every subject has a non-empty name in all three languages', () => {
    for (const s of subjects) for (const lang of LANGS) expect(s.name[lang].trim()).not.toBe('')
  })

  it('every description key exists, and the 13 key subjects have one', () => {
    const withDesc = subjects.filter((s) => s.descKey)
    expect(withDesc).toHaveLength(13)
    for (const s of withDesc) expect(dictionaries.en).toHaveProperty(s.descKey!)
  })

  it('never mentions semesters, grades, GPA or retakes', () => {
    const text = [
      ...LANGS.flatMap((l) => Object.values(dictionaries[l])),
      ...subjects.flatMap((s) => Object.values(s.name)),
    ].join('\n')
    expect(text).not.toMatch(/semester|\bgrades?\b|\bGPA\b|retake|семестр|средний балл|пересдач/i)
  })

  it('contains no private data patterns (phone, date of birth, e-mail)', () => {
    const text = LANGS.flatMap((l) => Object.values(dictionaries[l])).join('\n')
    expect(text).not.toMatch(/\+?7[\s-]?\(?7\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/) // KZ phone
    expect(text).not.toMatch(/\b\d{2}[./]\d{2}[./](19|20)\d{2}\b/) // dd.mm.yyyy
    expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/) // e-mail
  })
})
