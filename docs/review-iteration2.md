# Iteration 2 — independent agentic review (part A) and decisions (part B)

Reviewer: Claude, acting as an independent reviewer of the whole repository after the cleanup,
tests, checks and documentation of iteration 2 part A (2026-12-06, `v0.1.2`).
Scope: code, accessibility, security, performance, i18n, documentation.

**Status (v1.0.0):** the owner decided on every suggestion on 2026-12-06 (part B). The Decision and
Commit columns below record the outcome; details per item follow the table. When written (part A),
none of the suggestions had been applied.

Effort: S = under an hour, M = a few hours, L = a day or more.
Risk = what could go wrong when making the change.

| # | Area | File(s) | Problem | Proposed change | Risk / effort | Decision | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accessibility, spec | `src/components/PageHeading.tsx`, `src/components/Layout.tsx`, planning doc AC-03 | AC-03 says focus stays on the language switch after switching; the code (following the Bolt build spec) moves focus to the page h1 after every route change, including a language-only change. A keyboard user who switches language must tab back through the header. T-07 currently asserts the h1 behaviour, so spec and test disagree with the planning document. | Decide one behaviour. Option A: when only the language segment changed (same page), keep focus on the clicked switch link and announce the change in a polite live region ("Русский"); other navigations still focus the h1. Option B: keep the code and update AC-03 to match. Update T-07 either way. | Low / S | **Accepted, option A.** AC-03 unchanged; T-07 updated. | `1b5b729` review-1 |
| 2 | Accessibility (WCAG 2.3.3), motion | `src/lib/SnowProvider.tsx` | A saved `site.snow=on` overrides `prefers-reduced-motion`: a visitor who once pressed "Start snow" and later turns on reduced motion in the OS still gets falling snow. AC-14 says snow is off when reduced motion is on. | Under reduced motion, ignore a saved `on` from an earlier visit; allow snow only after an explicit "Start snow" in the current session (keep the choice in memory, not storage). Add a T-16 case with a pre-set `site.snow=on`. | Low / S | **Accepted.** | `b7102e4` review-2 |
| 3 | Licences, legal | `vite.config.ts`, `public/`, `THIRD_PARTY_LICENSES.md` | The minifier strips licence comments: `dist/` contains React, React DOM, React Router and lucide-react code (MIT/ISC require the copyright and permission notice in copies), but only Tailwind's notice survives. The repository has the notices; the deployed site does not. Also the planning doc (8.6) lists the Fontsource package as MIT; it is OFL-1.1. | Ship a plain-text `third-party-licenses.txt` in `public/` (generated from `node_modules/*/LICENSE` for the shipped packages) and link it from the privacy section, or configure Rolldown to keep legal comments. Correct the planning doc table. | Low / S | **Accepted** (owner fixes the Fontsource licence in the planning doc). | `bd11eab` review-3 |
| 4 | Security, performance | new `public/.htaccess` | No server headers are set: the meta CSP cannot express `frame-ancestors` (clickjacking), and there is no `X-Content-Type-Options`, `Referrer-Policy`, HTTPS redirect or caching policy. Planning doc 8.4 planned an `.htaccess`. Hashed assets could be cached for a year; `index.html` should not be. | Add `.htaccess` (< 10 KB host limit): redirect HTTP→HTTPS; `Header set` for CSP (same policy plus `frame-ancestors 'none'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` (camera, microphone, geolocation off); `Cache-Control: public, max-age=31536000, immutable` for `/assets/`, `no-cache` for `index.html`. Extend T-25 to check the file. | Medium (a directive the host does not support causes HTTP 500; must be verified on the live site, then rolled back if needed) / S–M | **Corrected:** minimal set only — HTTPS redirect, nosniff, Referrer-Policy, X-Frame-Options DENY / frame-ancestors 'none'; no caching rules; README rollback. **Revisited in v1.0.0 on live evidence:** `Cache-Control: no-cache` for `index.html` only. | `8160222` review-4; `6ca4aac` (v1.0.0) |
| 5 | Content accuracy, traceability | `src/data/subjects.ts`, `src/i18n/*.ts`, new `content/` | The headers say the data was generated from `bolt_prompt_01.md`, but neither the source (`subjects.md`, the content file) nor the generator is in the repository. NFR-09 promised an automated character-for-character comparison with `subjects.md`; T-02 checks counts and structure only. A future edit to a subject name would not be caught. | Commit `content/subjects.md` and `content/site-content.txt` as the reviewed sources, plus a small script or unit test (T-26) that parses them and compares every subject name, code, group and status and every dictionary string exactly. Point the file headers at `content/`. | Low / S | **Accepted.** | `088c7c9` review-5 |
| 6 | Testing, process | new `.github/workflows/check.yml`, `playwright.config.ts` | Checks only run on the developer's machine, and only in Chromium; NFR-08 requires Firefox and Safari. "A human reviews before merge" has no automated evidence on the pull request. | Add a GitHub Actions workflow that runs `npm ci`, `npx playwright install --with-deps`, `npm run check` and `npm run audit` on push and pull request, with Playwright projects for Chromium, Firefox and WebKit (mobile Safari profile). Protect `main` so merging needs a passing check and one approval. | Low (more test time; WebKit may expose real layout bugs) / M | **Corrected:** Chromium only, no required approvals (single developer); Firefox/Safari recorded as manual checks (NFR-08). | `167daf9` review-6 |
| 7 | Performance | `package.json`, `scripts/`, `docs/traceability.md` | NFR-06 sets Lighthouse Performance ≥ 90 and LCP ≤ 2.5 s on mobile, but no check measures them; only file sizes and the JS budget are enforced. The h1 uses Inter, whose Latin file (47 KB) is discovered only after the CSS loads, so the hero may swap fonts late on slow connections. | Add `npm run perf` running Lighthouse (Apache-2.0) in mobile mode against `vite preview` for Home in each language and fail below the budget; record scores in traceability. If LCP is the font swap, add `<link rel="preload" as="font" type="font/woff2" crossorigin>` for the Latin and Cyrillic files via the Vite HTML transform. | Low / M | **Rejected.** Owner runs Lighthouse manually in Chrome DevTools on the deployed site. | — (no code) |
| 8 | Performance, battery | `src/components/WinterScene.tsx` | The snow loop redraws the full-screen canvas on every animation frame (60–120 Hz on modern phones) for the whole visit, even while the visitor is just reading. It is the only continuous CPU/GPU work on the page. | Cap drawing to about 30 fps (skip frames when less than 33 ms passed), lower the flake count on small screens, and stop the loop when `navigator.connection?.saveData` is true. Keep the existing pause-on-hidden behaviour. Check in DevTools Performance that idle CPU drops. | Low / S | **Accepted.** | `6d8bb35` review-8 |

## Decisions and outcomes (part B, 2026-12-06)

1. **Focus after a language switch — accepted, option A.** A language-only change keeps focus on
   the clicked switch link (header or Home selector) and announces the new language in a polite live
   region (`#lang-status`); page navigation still scrolls to the top and focuses the h1. The content
   wrapper is keyed by page, so a language switch re-renders in place. AC-03 is now met as written;
   T-07 checks focus, `aria-current`, the announcement and that page navigation still focuses the h1.
2. **Reduced motion vs saved snow — accepted.** Under `prefers-reduced-motion` a saved "on" from an
   earlier visit is ignored; only "Start snow" in the current visit turns it on (kept in memory).
   T-16 covers the saved-"on" case; T-17 checks that without reduced motion it is still respected.
3. **Licence notices in dist — accepted.** `public/third-party-licenses.txt` (generated by
   `npm run licenses`, ASCII only) ships with the site and is linked from the privacy section in all
   three languages (new string `privacy.licenses`, kk/ru for owner review). T-33 checks the link,
   that the file is served, and fails `npm run check` if it is out of date.
4. **`.htaccess` — corrected.** Minimal file only: HTTP→HTTPS redirect (reads `X-Forwarded-Proto`,
   both conditions must say "not https" to avoid the loop reported on InfinityFree), and
   `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`,
   `Content-Security-Policy: frame-ancestors 'none'` inside `<IfModule mod_headers.c>`. No caching.
   README documents the rollback (delete `htdocs/.htaccess`). T-34 allows only these directives.
   **Not verified on Apache** (none available here); the owner tests it on the live site.

   **Revisited in v1.0.0 (2026-12-06), based on live evidence.** The owner's check of the deployed
   v0.2.0 (Zen Browser) showed that the file works on InfinityFree (no HTTP 500, `http://` → `https://`,
   all four headers present, `Server: openresty`), so `mod_headers` is proven to work. It also showed
   that the host itself sends `Cache-Control: max-age=2592000, public, proxy-revalidate` and a
   30-day `Expires` with `index.html`. After a redeploy, a returning visitor could get a stale
   `index.html` that points to hashed assets that were deleted: a blank page. Decision: add one rule,
   `Header always set Cache-Control "no-cache"` inside `<FilesMatch "^index\.html$">`, and no other
   caching rules (hashed `assets/` files keep the host's 30 days; their names change when they change).
   T-34 now requires exactly this block and rejects a `Cache-Control` anywhere else.
   Verified on a local Apache 2.4.58 (not InfinityFree) serving `dist/`: `/` and `/index.html` get
   `Cache-Control: no-cache` plus the four headers; an `assets/` file and `third-party-licenses.txt`
   get no `Cache-Control` from the file; plain `http://` gets a 301 to `https://`. Whether the host's
   proxy keeps, replaces or adds to this header on the live site must be checked after the deploy.
5. **Content sources — accepted.** `content/subjects.md` (byte-identical to the owner's file) and
   `content/site-content.txt` (135 strings). T-26 compares every string and every subject (order,
   group, code, names, status, description mapping) exactly; verified to fail on a one-letter change.
6. **CI — corrected.** `.github/workflows/check.yml` runs `npm ci`, installs Chromium,
   `npm run check` and `npm run audit` on push and pull request; read-only token; no required
   approvals. Uses `actions/checkout@v6` and `actions/setup-node@v6` (Node 24 runtime; Node 20
   actions no longer run on GitHub). Validated as YAML only when written; **update 2026-12-06: run #1
   on commit `85ef2b6` (`main`) passed on GitHub in 2 min 38 s (reported by the owner).**
   NFR-08 is covered by the owner's manual checks in Zen Browser (Gecko) and iPad Safari (WebKit).
7. **Automated Lighthouse budget — rejected.** Reason: the InfinityFree browser check blocks
   automated tools on the deployed site, and a local Lighthouse run would not measure the real host.
   The owner runs Lighthouse manually in Chrome DevTools on the deployed site and records the
   scores in `docs/traceability.md` (NFR-06). No code change.
8. **Snow cost — accepted.** About 30 drawn frames per second at any refresh rate (measured in
   Chromium: 60 display frames/s, 30 snow draws/s), 28 / 42 / 60 flakes below 640 / 1024 px / above,
   and Save-Data turns snow off like reduced motion (Start snow in this visit still works). T-27.

## Defects from the owner's testing of deployed v0.1.1 (part B)

Reported 2026-12-06 from a laptop (1920 px at 125 % scaling, Zen Browser) and an iPad (Safari).

| ID | Defect | Root cause | Fix | Test | Commit |
| --- | --- | --- | --- | --- | --- |
| D-1 | kk header menu wrapped to a second row at ~1440 px | The one-row header has at most 1216 px; kk needs ~1176 px and ru ~1208 px in Chromium with Inter, so slightly wider text (another engine's font rendering, a fallback font, zoom) wrapped the menu. The referenced screenshot was a stale file from the interrupted first CP3 run, but the margin was real: with a wider font (DejaVu Sans) or 0.08 em extra letter spacing the old header wraps at 1440–1920 px in kk and ru | Header measures itself: one row only if logo + full menu + controls fit, otherwise two rows; the menu never wraps | T-28 (19 cases) | `09e4a2d` |
| D-2 | Dark text halo on the active amber "Қазақша" button | The screenshot was a stale file from the interrupted first CP3 run (before the amber exception). T-29 then found a real case: when a filter pill or language button stops being active, its amber fades out over 150 ms while the halo returned at once | `.no-halo` on controls that draw their own background, in every state | T-29 (6 cases) | `5b0999f` |
| D-3 | Inactive Home language buttons semi-transparent, ridge shows through | `bg-surface/70` (hobby chips: `bg-surface/80`, same problem) | Solid `bg-surface` | T-30 (3 cases) | `296f628` |
| D-4 | On a tablet the mountains rise into the hero paragraph | Scene height followed width only (24vw, ≤ 330 px); on short, wide screens (1024×768, 1180×820, 1280×720, 1536×730) the ridges reached 12–107 px into the hero text | Height also capped by what is left below the hero (100svh − 600 px; − 470 px on phones), at least 72 px. Follow-up: on 1280×720 and 1536×730 the capped scene cropped the peaks into a flat band, so the range is now scaled by its height and repeated, mirrored, across the width | T-31 (13 sizes; also asserts peaks are not cropped) | `24d8c8f`, `7a73703` |
| D-5 | ~400 px of empty landscape after the footer | A spacer the height of the scene after the footer | Spacer removed; main gets bottom padding instead; footer is last | T-32 (3 sizes × 8 pages × 3 languages) | `7a29c72` |

| D-6 | (found on deployed v0.2.0) With a window ~590 px tall (desktop with DevTools open), and on landscape phones, the mountains overlap the hero text again | The D-4 cap kept a 72 px minimum scene; with no room left below the hero the ridges rose 3–210 px into the text (measured at 844×390, 740×360, 1920×600, 1366×600, 1280×590) | No minimum: the scene is a CSS size container and below 72 px shows only a 36 px strip of foreground and city lights, never ridges | T-31 (+4 sizes: 844×390, 740×360, 1920×600, 1366×600) | `74f4d9e` |

Process note: the stale screenshots behind D-1 and D-2 came from the interrupted first CP3 run and
were packed into the CP3 "after" folder by mistake. Screenshots are now taken into a fresh folder
per run.

## Final iteration (v1.0.0, 2026-12-06)

Input: the owner's checks of the deployed v0.2.0 on InfinityFree in Zen Browser and the first
GitHub Actions run (recorded in docs/security.md "Live checks" and docs/traceability.md).

| # | Change | Reason | Test | Commit |
| --- | --- | --- | --- | --- |
| 1 | Kazakh `privacy.licenses` → «Сайтта қолданылатын үшінші тарап компоненттерінің лицензиялары» (kk.ts and content/site-content.txt) | Owner's wording | T-26, T-01 | `5ef1a02` |
| 2 | `Cache-Control: no-cache` for `index.html` only (review item 4 revisited) | Live evidence: `.htaccess` and `mod_headers` work on the host; the host caches `index.html` for 30 days | T-34 | `6ca4aac` |
| 3 | D-6: no ridges on short viewports, lights strip only | Owner's live check | T-31 | `74f4d9e` |
| 4 | Live checks recorded; manual user test and Lighthouse marked as done by the owner on the deployed v1.0.0 | Traceability | — | docs commit before the release |
| 5 | Version 1.0.0, commit "Release 1.0.0"; **no tag** (the owner tags after verifying the deployed site) | Release | `npm run check` | "Release 1.0.0" |

## Things checked and found in good order

- URL input: no raw value is rendered or redirected to; no `dangerouslySetInnerHTML`, `eval` or
  `innerHTML` anywhere in `src/`.
- CSP has no `unsafe-*` or wildcards; `index.html` has no inline script or style; all assets local.
- i18n: 134 keys, full parity across kk/ru/en, matching placeholders; Kazakh glyphs served from
  self-hosted Inter subsets.
- axe-core: 0 violations on 8 pages × 3 languages after the label-in-name fix.
- `npm audit`: 0 vulnerabilities; no secrets or private e-mail addresses in files.
- Every dist file well under 1 MB; initial JS 99 KB gzip.
