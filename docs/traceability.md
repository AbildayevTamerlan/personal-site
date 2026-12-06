# Traceability: acceptance criteria → tests → results

Acceptance criteria (AC) and requirements (FR, NFR) come from the planning document
"Personal Website — Requirements and Design Package". Automated tests run with `npm run check`;
results below are from the run on **2026-12-06** for **v1.0.0** (Chromium, local production build).
"Manual" items are checked by hand on the deployed site and dated when done.

## Acceptance criteria

| AC | Requirement | Test ID | How it is tested | Result | Date |
| --- | --- | --- | --- | --- | --- |
| AC-01 | FR-03 | T-05, T-31 | Browser, 360×640, kk/ru/en: name, lead and direction end above 640 px; the mountains stay below the hero text on 17 screen sizes; no ridges (only the lights strip) where there is no room | Pass | 2026-12-06 |
| AC-02 | FR-03 | T-06, T-04 | Browser: selector has three links, each named in its own language with `lang`/`hreflang`; unit: resolution order saved → browser → en | Pass | 2026-12-06 |
| AC-03 | FR-02 | T-07 | Browser: switch links point to the same page; switching ru→en keeps Education, updates the address, **keeps focus on the switch** and announces "English" in a polite live region; Home selector keeps focus; page navigation still focuses the h1 | Pass (deviation from v0.1.2 resolved by review-1) | 2026-12-06 |
| AC-04 | FR-01, FR-02, FR-12 | T-08, T-01, T-04, T-26 | Browser: `<html lang>`, title and meta description on 7 pages × 3 languages; saved language reused. Unit: key parity, storage, every string equals content/site-content.txt | Pass | 2026-12-06 |
| AC-05 | FR-04 | T-09 | Browser, 3 languages: KBTU, military department (localized cycle name), lyceum, languages; link to Subjects | Pass | 2026-12-06 |
| AC-06 | FR-05 | T-10, T-02, T-26 | Browser: 33 cards in 5 groups, live count; unit: 33 subjects, 21/6/6, no semesters/grades; every subject equals content/subjects.md | Pass | 2026-12-06 |
| AC-07 | FR-05 | T-10, T-02, T-26 | Browser: descriptions in the page language; unit: 13 description keys exist and match the content source | Pass | 2026-12-06 |
| AC-08 | FR-06 | T-10 | Browser: radios (desktop) and select (phone, kk): counts 21/6/6, empty groups hidden, live region text | Pass | 2026-12-06 |
| AC-09 | FR-07 | T-11 | Browser, 3 languages: football is the only achievement; no olympiad/hackathon; military only under Extracurricular; no ages | Pass | 2026-12-06 |
| AC-10 | FR-08 | T-12 | Browser, 3 languages: both tracks, subject-test website "In progress", ebook reader "Planned", 4 skills, GitHub link, no "This website" | Pass | 2026-12-06 |
| AC-11 | FR-10 | T-13 | Browser, 3 languages: every external link has `target=_blank`, `rel=noopener noreferrer`, hidden "(opens in a new tab)", allowed URL | Pass | 2026-12-06 |
| AC-12 | FR-10 | T-14, T-33 | Browser, 3 languages: footer Privacy → privacy heading focused and visible; p1–p3 present; link to the third-party licences, file served | Pass | 2026-12-06 |
| AC-13 | FR-11, NFR-03 | T-15, T-28 | Browser: skip link, 2 px amber focus ring, mobile menu Enter/Space/Escape; desktop header menu never wraps | Pass | 2026-12-06 |
| AC-14 | FR-13 | T-16, T-27 | Browser with reduced motion: "Start snow", canvas empty, twinkle ≈ 0 s; a saved "on" from an earlier visit is ignored until Start snow in this visit; Save-Data turns snow off | Pass | 2026-12-06 |
| AC-15 | FR-13 | T-17 | Browser: Pause → stays off on another page and after reload; a saved "on" is respected without reduced motion | Pass | 2026-12-06 |
| AC-16 | FR-14, input validation | T-03, T-18 | Unit: resolver cases. Browser: 14 unknown/hostile addresses → Home, the right page or "Page not found"; no raw text, no script, no errors | Pass | 2026-12-06 |
| AC-17 | FR-09 | T-19 | Browser, 3 languages: Now → Next → Study in order, planned courses | Pass | 2026-12-06 |

## Non-functional requirements

| NFR | Test ID | How it is tested | Result | Date |
| --- | --- | --- | --- | --- |
| NFR-01 Responsiveness | T-22, T-28, T-31, T-32, T-05 | No horizontal scroll at 360 px on 8 pages × 3 languages; header menu never wraps at 1024–1920 px (also with wider text); mountains below the Home hero text on 17 sizes, none on short viewports (landscape phones, 600 px tall windows); footer last on every page at 3 sizes | Pass | 2026-12-06 |
| NFR-02 Usability | T-07, T-15 | Every page one click away; language switch on every page keeps focus | Pass | 2026-12-06 |
| NFR-02 Usability | manual (owner) | User test on the deployed site | Done by the owner on the deployed v1.0.0 — results in the report | — |
| NFR-03 Accessibility | T-20, T-21, T-15, T-07, T-29, T-30 | axe-core WCAG 2.0/2.1/2.2 A+AA + best practices on 8 pages × 3 languages: 0 violations; `html lang`, UTF-8, Kazakh glyphs; language change announced; no text halo on amber buttons in any state; solid backgrounds on buttons over the scene | Pass | 2026-12-06 |
| NFR-04 Privacy | T-25, T-02, T-24 | No external hosts or remote assets in the build; no phone/date of birth/e-mail/grades in content; no private e-mails in the repository | Pass | 2026-12-06 |
| NFR-05 Security | T-25, T-34, T-24, T-18, audit | CSP directives present and not weakened; `.htaccess` only the approved directives, with `Cache-Control: no-cache` for `index.html` only; secret scan; URL validation; `npm audit`: 0 vulnerabilities | Pass | 2026-12-06 |
| NFR-05 Security | manual (owner), live | Deployed v0.2.0, Zen Browser: no HTTP 500, `http://` → `https://`, all four `.htaccess` headers in the response, `Server: openresty`; host adds 30-day caching to `index.html` (led to the v1.0.0 cache rule). Details in docs/security.md "Live checks" | Pass (v0.2.0); `index.html` cache header to be checked on the deployed v1.0.0 | 2026-12-06 |
| NFR-06 Performance | T-23, T-27 | Every dist file < 1 MB (largest 213 KB); initial JS 100.0 KB gzip of 150 KB; snow ≈ 30 draws/s, 28 flakes on phones | Pass | 2026-12-06 |
| NFR-06 Performance | manual (owner) | Lighthouse in Chrome DevTools on the deployed site: Performance ≥ 90, LCP ≤ 2.5 s on mobile (automation rejected, review item 7) | Done by the owner on the deployed v1.0.0 — results in the report | — |
| NFR-07 Maintainability | T-01, T-26, T-33, typecheck, lint, CI | Strict TypeScript for app, config and tests; lint with warnings as errors; content and licence files checked against their sources; `npm run check` in GitHub Actions on push and PR | Pass locally; the CI workflow has not run on GitHub yet | 2026-12-06 |
| NFR-07 Maintainability | CI (GitHub Actions) | Workflow "check" run #1 on commit `85ef2b6` (`main`): `npm ci`, `npm run check`, `npm run audit` in Chromium (reported by the owner) | Pass, 2 min 38 s | 2026-12-06 |
| NFR-08 Compatibility | automated: all Chromium tests | Automated coverage is **Chromium only** (local and CI) | Pass (Chromium) | 2026-12-06 |
| NFR-08 Compatibility | manual (owner) | Deployed **v0.1.1**: **Zen Browser (Gecko)** on a laptop at 1920 px with 125 % scaling and **Safari (WebKit) on an iPad**; found D-1 to D-5, fixed in v0.2.0. Deployed **v0.2.0**: Zen Browser, headers, redirect and caching (NFR-05); found D-6 (ridges over the hero text in a ~590 px tall window), fixed in v1.0.0 | Done for v0.1.1 and v0.2.0 (Zen Browser) by the owner; final cross-browser check done by the owner on the deployed v1.0.0 — results in the report | 2026-12-06 |
| NFR-09 Content accuracy | T-26, T-02, T-01 | Every string and every subject equals the owner-reviewed sources in `content/` character for character; counts, groups, statuses, descriptions | Pass | 2026-12-06 |

## Test catalogue

| ID | Name | Type | File | Cases |
| --- | --- | --- | --- | --- |
| T-01 | i18n key parity and completeness | Unit | tests/unit/i18n.test.ts | 6 |
| T-02 | Subjects data integrity and privacy | Unit | tests/unit/subjects.test.ts | 6 |
| T-03 | URL validation (resolver) | Unit | tests/unit/resolve.test.ts | 5 |
| T-04 | Language resolution and storage | Unit | tests/unit/lang.test.ts | 6 |
| T-05 | Home first screen on a phone | Browser | tests/e2e/site.spec.ts | 3 |
| T-06 | Home language selector | Browser | tests/e2e/site.spec.ts | 1 |
| T-07 | Language switch: same page, focus kept, language announced | Browser | tests/e2e/site.spec.ts | 3 |
| T-08 | html lang, title, description; saved language | Browser | tests/e2e/site.spec.ts | 4 |
| T-09 | Education content | Browser | tests/e2e/site.spec.ts | 3 |
| T-10 | Subjects list, descriptions, filter | Browser | tests/e2e/site.spec.ts | 5 |
| T-11 | Activities: only the real achievement | Browser | tests/e2e/site.spec.ts | 3 |
| T-12 | Projects | Browser | tests/e2e/site.spec.ts | 3 |
| T-13 | External links | Browser | tests/e2e/site.spec.ts | 3 |
| T-14 | Privacy statement and footer link | Browser | tests/e2e/site.spec.ts | 3 |
| T-15 | Keyboard use | Browser | tests/e2e/site.spec.ts | 3 |
| T-16 | Reduced motion (incl. a saved "snow on") | Browser | tests/e2e/site.spec.ts | 2 |
| T-17 | Snow preference persists / saved "on" respected | Browser | tests/e2e/site.spec.ts | 2 |
| T-18 | URL validation in the browser | Browser | tests/e2e/url.spec.ts | 14 |
| T-19 | Plans | Browser | tests/e2e/site.spec.ts | 3 |
| T-20 | axe-core scan, 8 pages × 3 languages | Browser | tests/e2e/a11y.spec.ts | 24 |
| T-21 | html lang, UTF-8, Kazakh letters | Browser | tests/e2e/a11y.spec.ts | 4 |
| T-22 | No horizontal scroll at 360 px | Browser | tests/e2e/a11y.spec.ts | 3 |
| T-23 | dist file sizes | Script | scripts/check-size.mjs | 1 |
| T-24 | Secret and hygiene scan | Script | scripts/check-secrets.mjs | 1 |
| T-25 | Built-output policy (CSP, assets, hosts) | Script | scripts/check-dist.mjs | 1 |
| T-26 | Content equals the reviewed sources in `content/` (review-5) | Unit | tests/unit/content.test.ts | 5 |
| T-27 | Snow cost: ~30 fps, flakes per width, Save-Data (review-8) | Browser | tests/e2e/snow.spec.ts | 3 |
| T-28 | Header menu never wraps; one or two clean rows (D-1) | Browser | tests/e2e/layout.spec.ts | 19 |
| T-29 | No text halo on amber buttons in any state (D-2) | Browser | tests/e2e/layout.spec.ts | 6 |
| T-30 | Solid backgrounds on language buttons and chips (D-3) | Browser | tests/e2e/layout.spec.ts | 3 |
| T-31 | Mountains below the Home hero text and peaks not cropped, 17 sizes; lights strip only on short viewports (D-4, D-6) | Browser | tests/e2e/layout.spec.ts | 17 |
| T-32 | Footer is the last element on every page (D-5) | Browser | tests/e2e/layout.spec.ts | 3 |
| T-33 | Third-party licences shipped, linked and up to date (review-3) | Browser + script | tests/e2e/site.spec.ts, scripts/gen-licenses.mjs | 3 + 1 |
| T-34 | `.htaccess` present, < 10 KB, only approved directives, `no-cache` for `index.html` only (review-4, revisited) | Script | scripts/check-dist.mjs | 1 |

Totals on 2026-12-06 (v1.0.0): 28 unit cases, 140 browser cases, 5 script checks — all passing.
Every new test for a defect was confirmed to **fail on the code before the fix** (T-28 with wider
text, T-29, T-30, T-31, T-32; in v1.0.0 the four new T-31 sizes with the old 72 px minimum scene, and
T-34 with four broken `.htaccess` variants) and to pass after it.

## Defects found and fixed

| Found by | Defect | Fix | Commit |
| --- | --- | --- | --- |
| T-20 (axe) | Logo and language links: `aria-label` did not contain the visible text (WCAG 2.5.3) | Names from text | "Fix label-in-name on the logo and language links" |
| oxlint | Four `only-export-components` warnings, one disable comment | Hooks moved to their own modules | "Fix lint warnings and tighten repo hygiene" |
| Owner (CP3 screenshot) | D-1 header menu wraps in kk | Measured one-row / two-row header | `09e4a2d` |
| Owner (stale screenshot); T-29 | D-2 dark halo on amber buttons (static: stale file; fading: real) | `.no-halo` on self-filled controls | `5b0999f` |
| Owner | D-3 semi-transparent language buttons (and chips) | Solid background | `296f628` |
| Owner, iPad Safari | D-4 mountains rise into the hero text on short screens | Scene height capped by the space below the hero; ridges scaled by height so peaks stay visible | `24d8c8f`, `7a73703` |
| Owner | D-5 empty landscape after the footer | Spacer removed, footer last | `7a29c72` |
| Owner, Zen Browser (~590 px tall window) | D-6 ridges over the hero text on short viewports | No minimum scene height; below 72 px only a lights strip (container query) | `74f4d9e` |
| Owner, live response headers | Host caches `index.html` for 30 days (stale page after redeploy) | `Cache-Control: no-cache` for `index.html` in `.htaccess` | `6ca4aac` |
