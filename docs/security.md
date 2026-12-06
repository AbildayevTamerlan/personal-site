# Security and privacy

The site is static: no backend, no database, no forms, no login, no cookies of its own and no
third-party requests. Most classic web risks therefore do not apply; the remaining ones are listed
here with the control and the check that proves it. Requirements: NFR-04 (privacy), NFR-05 (security).

## Transport: HTTPS

- InfinityFree issues SSL automatically for free subdomains (since May 2025); no certificate
  management is needed. Use the bare subdomain: SSL does not cover a `www.` prefix.
- HTTPS is verified by hand after each deploy (see the checklist below), because the host's bot
  check blocks automated tools. Last verified: 2026-12-06, deployed v0.2.0 (see "Live checks").

## Content-Security-Policy and page policies

The production `index.html` carries this policy as a `<meta http-equiv>` tag, injected by
`vite.config.ts` at build time:

```
default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'none'
```

| Directive | Effect |
| --- | --- |
| `default-src 'self'` | Scripts, styles, fonts and connections only from the site itself: no CDN, no analytics, no injected remote script |
| `img-src 'self' data:` | Images only from the site or inline data URIs |
| `object-src 'none'` | No plugins or embedded objects |
| `base-uri 'self'` | A `<base>` tag cannot redirect relative URLs elsewhere |
| `form-action 'none'` | No form can submit anywhere |

Other policies:

- `<meta charset="UTF-8">` first in `<head>`; `<meta name="viewport">`; `theme-color`.
- No inline `<script>`, inline event handlers or inline `style` attributes in `index.html`.
- External links use `target="_blank" rel="noopener noreferrer"`.
- Check **T-25** (`scripts/check-dist.mjs`) fails the build check if any directive is missing or
  weakened (`unsafe-inline`, `unsafe-eval`, `*`), if `index.html` gains inline script or style, or if
  the bundle mentions an unexpected external host.
- Limits of a meta-tag CSP: `frame-ancestors` (clickjacking protection), `report-uri` and other
  response headers cannot be set this way. `public/.htaccess` (copied to `dist/`) therefore adds a
  minimal set of HTTP headers on Apache: `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY` and `Content-Security-Policy:
  frame-ancestors 'none'`, plus an HTTP→HTTPS redirect that reads `X-Forwarded-Proto` (SSL ends in
  front of Apache on InfinityFree). Since v1.0.0 it also sends `Cache-Control: no-cache` for
  `index.html` only (the host caches every file for 30 days; a stale `index.html` would point to
  deleted assets after a redeploy). No other rules. Headers sit in `<IfModule>` blocks so
  a missing module is skipped, not an error. **T-34** fails the check if the file is missing, over
  10 KB, contains any other directive, or lacks the `index.html` rule. These headers can only be verified on the live site
  (manual checklist below); the README explains how to roll the file back.
- The dev server (`npm run dev`) runs without the CSP because hot reload needs inline styles.

## No forms, no data collection

- No forms, no accounts, no comments, no analytics, no ads, no tracking pixels.
- The site stores two preferences in the visitor's own `localStorage`: `site.lang` (`kk`/`ru`/`en`)
  and `site.snow` (`on`/`off`). Values read back are validated; anything else is ignored (T-04).
  Storage access is wrapped in `try/catch`, so blocked storage does not break the site.
- The host sets its own `__test` cookie for its bot check and may keep server logs with IP
  addresses. This is disclosed in the privacy statement on the Contact page (`privacy.p3`, T-14).
- Personal data on the site is limited to the owner-approved public list (planning document 5.3).
  T-02 guards against phone numbers, dates of birth, e-mail addresses and grades in the content.

## Input validation

The only user input is the address: `#/:lang/:page`.

- All decisions live in `src/routing/resolve.ts` (pure functions):
  - a language in another case (`#/EN/plans`) → `/en/plans`;
  - a page without a language (`#/subjects`) → the resolved language;
  - an invalid language → the same **known** page in the resolved language;
  - anything else → `/:lang/not-found`.
- Raw text from the address is never copied into a redirect or into the language switch, and is
  never rendered: pages only display dictionary strings. React escapes all text output, and the code
  uses no `dangerouslySetInnerHTML`, `eval` or `innerHTML`.
- Tested by **T-03** (unit: case, traversal, script-like and very long values) and **T-18**
  (browser: 14 hostile or malformed addresses, including `<img onerror>`, `javascript:`, encoded
  `<script>`, malformed percent-encoding and 3,000-character paths; no script runs, no raw text
  appears, no errors).

## Dependency audit

- `npm audit` on 2026-12-06: **0 vulnerabilities** (info 0, low 0, moderate 0, high 0, critical 0)
  across 151 packages (12 production, 140 development).
- Run `npm run audit` (fails on high or critical) before each release and record the result here.
- Runtime dependencies are few (React, React DOM, React Router, lucide-react, Inter); everything else
  is build or test tooling that is not shipped. `npm ci` installs exactly the locked versions.

## Secrets

- The repository holds no secrets: there is no backend, API key or deploy token. FTP and
  InfinityFree credentials stay in a password manager, never in the repository or scripts.
- **T-24** (`scripts/check-secrets.mjs`) scans all committable files and `dist/` for private keys,
  cloud and GitHub tokens, JWTs, password assignments, credentials in URLs and e-mail addresses
  (only git noreply addresses are allowed), and rejects `.patch`, `.bundle`, `.zip`, `.env`, `.pem`
  and similar files. `.gitignore` excludes those file types as well.
- Accounts (GitHub, LinkedIn, InfinityFree, the e-mail behind them) use unique passwords and
  two-factor authentication.

## Backup strategy

| Copy | What | When |
| --- | --- | --- |
| GitHub repository | Full history (source, tests, docs) | Push after each reviewed commit |
| Git bundle (`git bundle create site-vX.bundle --all`) | Full history in one file, restorable with `git clone` | Each release / checkpoint |
| `dist` zip | Exactly what was uploaded to `htdocs/` | Each deploy |
| Local copy | Working copy on the owner's computer plus an external drive or cloud folder | Ongoing |

InfinityFree keeps no backups of free accounts, so the hosted files are never the only copy.
Restore = `git clone site-vX.bundle`, `npm ci`, `npm run check`, upload the matching `dist` zip.

## Hosting limitations

- **Browser bot check:** InfinityFree answers first requests with a JavaScript challenge that sets the
  `__test` cookie and reloads. Automated tools (Lighthouse CI, link checkers, curl, Playwright
  against the live URL, social-media previews, non-JS crawlers) see the challenge, not the site.
  All automated tests therefore run against the local production build; **checks of the deployed
  site are manual.**
- File limits: 1 MB per HTML/JS file, 10 MB per other file, about 30,000 files (enforced by T-23).
- Server headers: only the small `.htaccess` set above. The host adds its own caching headers
  (`Cache-Control: max-age=2592000, public, proxy-revalidate`, `Expires` +30 days) to every file.

## Live checks (recorded)

| Date | Version | Who, browser | What was verified | Result |
| --- | --- | --- | --- | --- |
| 2026-12-06 | v0.2.0 deployed on InfinityFree | Owner, Zen Browser (Gecko) | `.htaccess` accepted: site loads, no HTTP 500; `http://` redirects to `https://`; the document response has `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'`; `Server: openresty` | Pass |
| 2026-12-06 | v0.2.0 deployed | Owner, Zen Browser (Gecko) | Caching: the host itself adds `Cache-Control: max-age=2592000, public, proxy-revalidate` and `Expires` (+30 days) to `index.html` | Finding: risk of a stale `index.html` after a redeploy; v1.0.0 adds `Cache-Control: no-cache` for `index.html` (review item 4, revisited) |
| 2026-12-06 | commit `85ef2b6` (v0.2.0 + docs) | Owner, GitHub Actions | Workflow "check", run #1 on `main`: `npm ci`, Chromium, `npm run check`, `npm run audit` | Pass, 2 min 38 s |
| — | v1.0.0 local build | Claude, local Apache 2.4.58 (not the host) | `dist/` served with `AllowOverride All`: `/` and `/index.html` get `Cache-Control: no-cache` and the four headers; an `assets/` file and `third-party-licenses.txt` get no `Cache-Control` from the file; plain HTTP gets 301 to HTTPS | Pass (local only) |
| — | v1.0.0 deployed | Owner | Manual checklist below, including the `index.html` `Cache-Control` | Done by the owner on the deployed v1.0.0 — results in the report |

## Deployed-site checks (manual)

After each upload, in a normal browser (desktop and phone):

- [ ] `http://` redirects to `https://` (301, no loop); the padlock shows a valid certificate.
- [ ] DevTools → Network → the document response shows `X-Content-Type-Options: nosniff`,
      `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'`.
      If the site shows HTTP 500 instead, delete `htdocs/.htaccess` (README) and record it.
- [ ] The `index.html` (document) response shows `Cache-Control: no-cache` (it may appear next to the
      host's own value; `no-cache` still forces revalidation).
- [ ] `#/kk/`, `#/ru/`, `#/en/` and one deep link (e.g. `#/kk/subjects`) open the right page.
- [ ] DevTools → Network: every request goes to the site's own host; no third-party requests.
- [ ] DevTools → Console: no CSP violations or errors.
- [ ] DevTools → Application: only `site.lang`, `site.snow` in localStorage; only the host's `__test` cookie.
- [ ] GitHub and LinkedIn links open the right profiles in a new tab.
- [ ] Footer "Privacy" goes to the privacy statement; its text matches what the host actually does.
- [ ] Record date, browser and result in `docs/traceability.md` (CP5).
