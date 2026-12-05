# Traceability: acceptance criteria → tests → results

Acceptance criteria (AC) and requirements (FR, NFR) come from the planning document
"Personal Website — Requirements and Design Package". Tests run with `npm run check`;
automated results below are from the run on **2026-12-06** (commit tagged `v0.1.2`, Chromium,
local production build). "Manual" items are checked by hand and dated when done.

## Acceptance criteria

| AC | Requirement | Test ID | How it is tested | Result | Date |
| --- | --- | --- | --- | --- | --- |
| AC-01 | FR-03 | T-05 | Browser, 360×640 phone, kk/ru/en: name, lead and direction end above 640 px | Pass | 2026-12-06 |
| AC-02 | FR-03 | T-06, T-04 | Browser: selector has three links, each named in its own language with `lang`/`hreflang`; unit: resolution order saved → browser → en | Pass | 2026-12-06 |
| AC-03 | FR-02 | T-07 | Browser: switch links point to the same page; switching ru→en keeps Education and updates the address | Pass, with a deviation: focus moves to the page h1 (build spec: "after every route change") instead of staying on the switch. See review item 1 | 2026-12-06 |
| AC-04 | FR-01, FR-02, FR-12 | T-08, T-01, T-04 | Browser: `<html lang>`, title and meta description on 7 pages × 3 languages; saved language reused at `#/`. Unit: key parity, storage | Pass | 2026-12-06 |
| AC-05 | FR-04 | T-09 | Browser, 3 languages: KBTU, military department (localized cycle name), lyceum, languages; link to Subjects | Pass | 2026-12-06 |
| AC-06 | FR-05 | T-10, T-02 | Browser: 33 cards in 5 groups, live count; unit: 33 subjects, 21/6/6, groups in order, no semesters/grades | Pass | 2026-12-06 |
| AC-07 | FR-05 | T-10, T-02 | Browser: descriptions in the page language (kk/ru/en); unit: 13 description keys exist | Pass | 2026-12-06 |
| AC-08 | FR-06 | T-10 | Browser: radios (desktop) and select (phone, kk): counts 21/6/6, empty groups hidden, live region text | Pass | 2026-12-06 |
| AC-09 | FR-07 | T-11 | Browser, 3 languages: football is the only achievement; no olympiad/hackathon; military only under Extracurricular; no ages | Pass | 2026-12-06 |
| AC-10 | FR-08 | T-12 | Browser, 3 languages: both tracks, subject-test website "In progress", ebook reader "Planned", 4 skills, GitHub link, no "This website" | Pass | 2026-12-06 |
| AC-11 | FR-10 | T-13 | Browser, 3 languages, Home/Projects/Contact: every external link has `target=_blank`, `rel=noopener noreferrer`, hidden "(opens in a new tab)", allowed URL | Pass | 2026-12-06 |
| AC-12 | FR-10 | T-14 | Browser, 3 languages: footer Privacy → Contact, privacy heading focused and visible; p1–p3 present, mentions `__test` | Pass | 2026-12-06 |
| AC-13 | FR-11, NFR-03 | T-15 | Browser: skip link first and visible on focus, moves focus to main; 2 px amber focus ring; mobile menu Enter/Space/Escape, closes on navigation | Pass | 2026-12-06 |
| AC-14 | FR-13 | T-16 | Browser with reduced motion: "Start snow" shown, canvas empty, twinkle animation ≈ 0 s | Pass | 2026-12-06 |
| AC-15 | FR-13 | T-17 | Browser: Pause → "Start snow", stays off on another page and after reload; `site.snow=off` | Pass | 2026-12-06 |
| AC-16 | FR-14, input validation | T-03, T-18 | Unit: resolver cases. Browser: 14 unknown/hostile addresses → Home, the right page or "Page not found"; no raw text, no script, no errors | Pass | 2026-12-06 |
| AC-17 | FR-09 | T-19 | Browser, 3 languages: Now → Next → Study in order, planned courses | Pass | 2026-12-06 |

## Non-functional requirements

| NFR | Test ID | How it is tested | Result | Date |
| --- | --- | --- | --- | --- |
| NFR-01 Responsiveness | T-22, T-05 | No horizontal scroll at 360 px on 8 pages × 3 languages; manual check at 768 and 1440 px (CP3 screenshots) | Pass | 2026-12-06 |
| NFR-02 Usability | T-07, T-15 | Every page one click away in the header; language switch on every page | Pass | 2026-12-06 |
| NFR-03 Accessibility | T-20, T-21, T-15 | axe-core WCAG 2.0/2.1/2.2 A+AA and best practices on 8 pages × 3 languages: 0 violations; `html lang`, UTF-8, Kazakh letters covered by self-hosted Inter | Pass | 2026-12-06 |
| NFR-04 Privacy | T-25, T-02, T-24 | No external hosts or remote assets in the build; no phone/date of birth/e-mail/grades in content; no private e-mails in repository | Pass | 2026-12-06 |
| NFR-05 Security | T-25, T-24, T-18, audit | CSP directives present and not weakened; no inline script/style; secret scan; URL validation; `npm audit`: 0 vulnerabilities | Pass | 2026-12-06 |
| NFR-06 Performance | T-23 | Every dist file < 1 MB (largest 213 KB); initial JS 99 KB gzip of 150 KB budget | Pass | 2026-12-06 |
| NFR-06 Performance | manual | Lighthouse Performance ≥ 90 and LCP ≤ 2.5 s on mobile | Not measured yet (review item 7) | — |
| NFR-07 Maintainability | T-01, typecheck, lint | Strict TypeScript for app, config and tests; lint with warnings as errors; missing key fails build | Pass | 2026-12-06 |
| NFR-08 Compatibility | manual | Firefox, Safari (macOS/iOS), Chrome on Android | Not tested yet (review item 6) | — |
| NFR-09 Content accuracy | T-02, T-01 | Subject counts, groups, statuses, descriptions; no placeholder or review markers | Pass; exact comparison with subjects.md not automated yet (review item 5) | 2026-12-06 |

## Test catalogue

| ID | Name | Type | File | Cases |
| --- | --- | --- | --- | --- |
| T-01 | i18n key parity and completeness | Unit | tests/unit/i18n.test.ts | 6 |
| T-02 | Subjects data integrity and privacy | Unit | tests/unit/subjects.test.ts | 6 |
| T-03 | URL validation (resolver) | Unit | tests/unit/resolve.test.ts | 5 |
| T-04 | Language resolution and storage | Unit | tests/unit/lang.test.ts | 6 |
| T-05 | Home first screen on a phone | Browser | tests/e2e/site.spec.ts | 3 |
| T-06 | Home language selector | Browser | tests/e2e/site.spec.ts | 1 |
| T-07 | Language switch keeps the page | Browser | tests/e2e/site.spec.ts | 1 |
| T-08 | html lang, title, description; saved language | Browser | tests/e2e/site.spec.ts | 4 |
| T-09 | Education content | Browser | tests/e2e/site.spec.ts | 3 |
| T-10 | Subjects list, descriptions, filter | Browser | tests/e2e/site.spec.ts | 5 |
| T-11 | Activities: only the real achievement | Browser | tests/e2e/site.spec.ts | 3 |
| T-12 | Projects | Browser | tests/e2e/site.spec.ts | 3 |
| T-13 | External links | Browser | tests/e2e/site.spec.ts | 3 |
| T-14 | Privacy statement and footer link | Browser | tests/e2e/site.spec.ts | 3 |
| T-15 | Keyboard use | Browser | tests/e2e/site.spec.ts | 3 |
| T-16 | Reduced motion | Browser | tests/e2e/site.spec.ts | 1 |
| T-17 | Snow preference persists | Browser | tests/e2e/site.spec.ts | 1 |
| T-18 | URL validation in the browser | Browser | tests/e2e/url.spec.ts | 14 |
| T-19 | Plans | Browser | tests/e2e/site.spec.ts | 3 |
| T-20 | axe-core scan, 8 pages × 3 languages | Browser | tests/e2e/a11y.spec.ts | 24 |
| T-21 | html lang, UTF-8, Kazakh letters | Browser | tests/e2e/a11y.spec.ts | 4 |
| T-22 | No horizontal scroll at 360 px | Browser | tests/e2e/a11y.spec.ts | 3 |
| T-23 | dist file sizes | Script | scripts/check-size.mjs | 1 |
| T-24 | Secret and hygiene scan | Script | scripts/check-secrets.mjs | 1 |
| T-25 | Built-output policy (CSP, assets, hosts) | Script | scripts/check-dist.mjs | 1 |

Totals on 2026-12-06: 23 unit cases, 82 browser cases, 3 script checks — all passing.

## Defects found by the tests and fixed

| Found by | Defect | Fix | Commit |
| --- | --- | --- | --- |
| T-20 (axe) | Logo and language links had an `aria-label` that did not contain their visible text (WCAG 2.5.3 label in name) | Names now come from text (sr-only full language name; site name as link text) | "Fix label-in-name on the logo and language links" |
| oxlint | Four `only-export-components` warnings, one disable comment | Hooks moved to `i18n/context.ts` and `lib/motion.ts`; explicit effect dependencies | "Fix lint warnings and tighten repo hygiene" |
