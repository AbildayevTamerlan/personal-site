# Tamerlan Abildayev — personal website

A static, trilingual (Kazakh, Russian, English) personal website with an "Almaty winter night"
theme: education, university subjects, activities, projects, plans and contact. It is built as a
traceable engineering process (requirements → design → code → tests → review → launch) for a KBTU
course project, and hosted on an InfinityFree subdomain over HTTPS.

The site has no backend, no forms, no login, no analytics and no external requests at runtime.

## Stack

| Area | Choice |
| --- | --- |
| UI | React 19, TypeScript 7 (strict) |
| Build | Vite 8 (Rolldown), Tailwind CSS 4 |
| Routing | React Router 7, `HashRouter` (`#/:lang/:page`) |
| Icons and font | lucide-react, Inter Variable self-hosted via `@fontsource-variable/inter` |
| Quality | oxlint, Vitest (unit), Playwright + axe-core (browser, accessibility) |

## Requirements

- Node.js 22 or newer, npm 10 or newer
- For browser tests: Playwright's Chromium (`npx playwright install chromium`), or an installed
  Chrome passed as `CHROME_PATH`, e.g. `CHROME_PATH=/usr/bin/google-chrome`

## Commands

```bash
npm ci                 # install exactly the locked dependencies
npm run dev            # dev server at http://localhost:5173 (no CSP in dev, see below)
npm run build          # type-check and build to dist/
npm run preview        # serve dist/ locally
npm run check          # the full quality gate — run before every commit
```

`npm run check` runs, in order, and stops at the first failure:

| Step | Command | Test IDs |
| --- | --- | --- |
| typecheck | `tsc -b` (app, config files and tests) | — |
| lint | `oxlint --deny-warnings` | — |
| i18n | `vitest run tests/unit/i18n.test.ts` | T-01 |
| unit | `vitest run` | T-01..T-04, T-26 |
| secrets | `node scripts/check-secrets.mjs` | T-24 |
| build | `vite build` | — |
| size | `node scripts/check-size.mjs` | T-23 |
| dist | `node scripts/check-dist.mjs` | T-25, T-34 |
| licences | `node scripts/gen-licenses.mjs --check` | T-33 |
| e2e | `playwright test` (against the production build) | T-05..T-22, T-27..T-33 |

On GitHub, `.github/workflows/check.yml` runs `npm ci`, installs Chromium, then `npm run check` and
`npm run audit` on every push and pull request (Chromium only; no required approvals).

Single steps are available as `npm run typecheck`, `lint`, `test:unit`, `test:i18n`, `test:e2e`,
`check:size`, `check:secrets`, `check:dist`, `licenses` (regenerate the licence file after
dependency updates) and `audit` (`npm audit --audit-level=high`).
Test IDs map to acceptance criteria in [docs/traceability.md](docs/traceability.md).

## Project structure

```
index.html                 entry; the CSP meta tag is added to the production build by vite.config.ts
public/favicon.svg         original snowflake icon
public/third-party-licenses.txt  licence notices shipped with the site (npm run licenses)
content/                   owner-reviewed sources: site-content.txt, subjects.md (checked by T-26)
src/
  App.tsx                  routes: #/ → resolved language, #/:lang/:page, lazy-loaded pages
  index.css                Tailwind, self-hosted font faces, theme tokens, the few animations
  components/              Layout, Header (nav, language switch, snow toggle, mobile menu), Footer,
                           WinterScene (mountains, moon, snow canvas), PageHeading, Status, subjects
  pages/                   Home, Education, Subjects, Activities, Projects, Plans, Contact, NotFound
  i18n/                    en.ts (reference), ru.ts, kk.ts, index.ts (languages, storage, resolution),
                           context.ts (useI18n, usePageMeta), LanguageProvider.tsx
  data/subjects.ts         33 subjects copied from content/subjects.md
  routing/resolve.ts       validation of the only user input: the address
  lib/                     reduced motion and snow preference, navigation helpers, profile links
scripts/                   check.mjs, size/secret/dist-policy checks, licence-file generator
.github/workflows/check.yml  CI: npm run check + npm audit on push and pull request
tests/unit, tests/e2e      Vitest and Playwright tests (IDs T-01..T-25)
docs/                      traceability.md, security.md, review notes
```

## How translations work

- All text lives in `src/i18n/en.ts`, `ru.ts` and `kk.ts` as flat keys (`'nav.home'`, `'meta.home.title'`).
- `en.ts` is the **reference**: its keys define the `Dictionary` type. `ru.ts` and `kk.ts` are typed as
  `Dictionary`, so a missing or extra key fails `tsc` and therefore the build. There is no runtime fallback.
- Unit test T-01 also checks for empty values, matching `{placeholders}` and leftover markers.
- Counts are written as `Label: {n}` so Russian and Kazakh need no plural rules.
- The owner-reviewed sources are in `content/`: `site-content.txt` (every string, `key | en | ru | kk`)
  and `subjects.md` (the 33 subjects exactly as in the KBTU student system). Unit test T-26 compares
  the dictionaries and `src/data/subjects.ts` with them character for character.
- To add a string: add a line to `content/site-content.txt`, add the key to `en.ts`, then to `ru.ts`
  and `kk.ts` (the build tells you what is missing), and have the owner review the Kazakh and
  Russian text.
- The language is the first part of the address (`#/kk/subjects`). The provider sets `<html lang>`,
  the page title and meta description, and saves the choice in `localStorage` (`site.lang`).

## Deploying to InfinityFree

1. Run `npm run check` and make sure it ends with `ALL CHECKS PASSED`.
2. Zip the **contents** of `dist/` (not the folder itself):
   `cd dist && zip -r ../site-dist.zip . && cd ..`
3. Open the InfinityFree control panel → **Online File Manager** → `htdocs/`.
4. **Delete the old files** in `htdocs/` (old `index.html`, `assets/`, `favicon.svg`, and the host's
   default placeholder page if it is still there). Old hashed files would otherwise pile up.
5. **Upload** `site-dist.zip` into `htdocs/` and **Unzip** it there (Upload & Unzip / Extract), then
   delete the zip from `htdocs/`. `index.html` must sit directly in `htdocs/`.
6. Open the site at the bare `https://` subdomain (free subdomains get SSL automatically; `www.` does not).
   Also open the `http://` address once: it should redirect to `https://` (from `.htaccess`).
7. Do the manual launch checks in [docs/security.md](docs/security.md#deployed-site-checks-manual):
   the host's bot check blocks automated tools, so the live site is checked by hand.

Keep the zip and a git bundle of each release as backups (see docs/security.md).

### The `.htaccess` file and rolling it back

`dist/` contains a small `.htaccess` (from `public/.htaccess`) with only: an HTTP→HTTPS redirect,
`X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`,
`Content-Security-Policy: frame-ancestors 'none'`, and `Cache-Control: no-cache` for `index.html`
(so visitors get the new page after a redeploy; the host caches files for 30 days). It is a hidden file: the zip includes it, but the
file manager may hide dot-files, so check that it arrived in `htdocs/`.

**Rolling back .htaccess:** if after uploading the site returns **HTTP 500**, redirects in a loop
("too many redirects"), or the file disappears, open the file manager, delete `htdocs/.htaccess`
(show hidden files if needed) and reload the site: it works without the file (only the redirect, the
four headers and the `index.html` cache rule are lost). Record what happened in `docs/review-iteration2.md` (item 4).
`npm run check` (T-34) guarantees the file only ever contains these approved lines.

## Known limitations

- **Hash routing:** addresses look like `/#/en/subjects`; search engines and `hreflang` ignore the
  fragment, so the three languages are not indexed as separate pages.
- **Host bot check:** InfinityFree serves a JavaScript cookie check (`__test`) before the site. Link
  previews, non-JavaScript crawlers, validators and automated test tools cannot see the live content,
  so every check of the deployed site (headers, Lighthouse, cross-browser) is manual.
- **Browser coverage:** automated tests (local and CI) run in Chromium only. Firefox (Gecko) and
  Safari (WebKit) are covered by the owner's manual checks on the deployed site (NFR-08 in
  docs/traceability.md); v0.1.1 was checked in both, deployed v0.2.0 in Zen Browser (headers and
  redirect). The owner's final checks are done on the deployed v1.0.0.
- **Performance is measured by hand:** Lighthouse runs manually in Chrome DevTools on the deployed
  site (automated budget rejected in review item 7); scores are recorded in docs/traceability.md.
- **`.htaccess` on the real server:** the redirect and the four headers were verified by the owner on
  the deployed v0.2.0 (2026-12-06). The `index.html` cache rule (v1.0.0) was tested only on a local
  Apache 2.4.58; whether InfinityFree's proxy (`Server: openresty`) passes it on must be checked after
  the deploy. If the host rejects the file, delete it (see "Rolling back .htaccess").
- **The host's own caching:** InfinityFree adds `Cache-Control: max-age=2592000` (30 days) and
  `Expires` to every file. Hashed `assets/` files are safe (new names on every change);
  `index.html` gets `no-cache` from `.htaccess`. The host's other files (e.g. `third-party-licenses.txt`)
  may be served from a visitor's cache for up to 30 days after an update.
- **CI** (`.github/workflows/check.yml`): run #1 on commit `85ef2b6` passed on GitHub (owner,
  2026-12-06); Chromium only.
- **Short viewports** (height below about 672 px, or 542 px on phones: landscape phones, desktop
  windows with DevTools open) show no mountain ridges, only a low strip of city lights, so ridges
  never cover the Home hero text. The switch uses a CSS container query (Chrome/Edge 105+,
  Safari 16+, Firefox 110+); older browsers always get the lights strip.
- **Meta tags are set by JavaScript**, so crawlers that do not run JavaScript only see the English
  defaults in `index.html`.
- **CSP via `<meta>`:** the full policy is a meta tag (the dev server runs without it, because hot
  reload needs inline styles); only `frame-ancestors` comes as a header, from `.htaccess`.
- **Header layout uses a measurement:** the one-row/two-row header decision runs in JavaScript after
  layout (no flash: `useLayoutEffect`); without JavaScript the site does not render anyway.
- **Save-Data** is only exposed by Chromium-based browsers (`navigator.connection.saveData`); in
  Firefox and Safari the snow follows reduced motion and the visitor's choice only.
- **No server-side backups** on free hosting: the repository and release archives are the backup.

## Licence

Code: MIT, see [LICENSE](LICENSE). The personal text content (biography, education, activities,
projects, plans) is not licensed for reuse. Third-party components: see
[THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).
