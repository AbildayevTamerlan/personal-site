# AGENTS.md — rules for AI agents working on this repository

These rules apply to any AI coding agent (and to people). If a request conflicts with a rule
below, stop and ask the owner instead of working around the rule.

## Project in one paragraph

Static, trilingual (kk / ru / en) personal website of Abildayev Tamerlan. React 19 + Vite 8 +
TypeScript (strict) + Tailwind CSS 4, React Router `HashRouter` with addresses `#/:lang/:page`.
No backend, no forms, no login, no analytics. Deployed as static files to InfinityFree.

## Commands

```bash
npm ci              # install (use the lockfile; do not add dependencies without asking)
npm run dev         # dev server
npm run build       # production build to dist/
npm run check       # FULL CHECK: typecheck, lint, i18n, unit, secrets, build, size, dist, e2e
```

Browser tests need Chromium (`npx playwright install chromium`) or `CHROME_PATH` set to a Chrome binary.

## Hard rules

1. **Run `npm run check` before every commit.** Commit only when it ends with `ALL CHECKS PASSED`.
   Never skip, delete or weaken a test or check to make it pass; fix the cause or ask.
2. **i18n: every key exists in kk, ru and en.** `src/i18n/en.ts` is the reference type; `ru.ts` and
   `kk.ts` must satisfy it so the build fails on a missing key. Never add a runtime fallback that
   hides a missing translation. Never hard-code user-visible text in components.
3. **Kazakh and Russian text is reviewed by the owner.** Mark new or changed kk/ru strings in the
   commit message so the owner can check them. Do not "improve" approved wording unasked.
4. **Content is copied, not written.** `src/data/subjects.ts` matches `content/subjects.md` and
   the dictionaries match `content/site-content.txt` character for character (T-26). Change the
   source and the code together; never edit one alone. No semesters, grades or retakes.
5. **Privacy: never add** photos of the owner, date of birth or age, phone, address, e-mail, grades
   or GPA, documents (diplomas, certificates, ID, student card), national ID numbers, or military
   details beyond the cycle and year already shown. Do not invent achievements, projects, skills
   or language levels; every claim must come from the owner.
6. **No external network requests or CDNs.** No remote fonts, scripts, styles, images, analytics,
   embeds or APIs. Fonts and icons stay self-hosted. Links to GitHub and LinkedIn are the only
   external URLs.
7. **The Content-Security-Policy must stay** as injected by `vite.config.ts`
   (`default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'none'`).
   Do not add `unsafe-inline`, `unsafe-eval`, wildcards or new sources. No inline scripts,
   inline event handlers or inline `style` attributes in `index.html`.
8. **Every file in `dist/` stays under 1 MB** (host limit), and initial JavaScript stays under
   150 KB gzipped. `scripts/check-size.mjs` enforces this.
9. **After any dependency update, run `npm run licenses`** and commit the regenerated
   `public/third-party-licenses.txt`; `npm run check` (T-33) fails until you do.
10. **No secrets in the repository.** No tokens, keys, passwords, FTP credentials or `.env` files.
   The only allowed e-mail addresses are git noreply addresses. No `*.patch`, `*.bundle` or `*.zip`
   files in the repository.
11. **Accessibility is not optional:** one `h1` per page, landmarks, keyboard use, visible focus,
    `prefers-reduced-motion` respected, decorative graphics `aria-hidden`. The axe scan (T-20)
    must stay clean.
12. **The address is untrusted input.** All handling of `#/:lang/:page` goes through
    `src/routing/resolve.ts`; never render or redirect to raw values from the URL.

## Way of working

- **Small, meaningful commits:** one logical change per commit, message says what and why.
  Keep generated code reviewed and tidy; no TODOs, `console.log` or dead code.
- Add or update tests with every behaviour change, with a test ID (T-xx) mapped to an acceptance
  criterion in `docs/traceability.md`.
- Update `README.md` / `docs/` when commands, structure or behaviour change.
- Do not change the design tokens, content or scope without the owner's request.
- **A human reviews before merge and before every deploy.** Agents do not deploy, push to the
  hosting account or publish anything themselves.
