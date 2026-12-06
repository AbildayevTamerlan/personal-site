// `npm run check` — the full local quality gate. Runs every step in order, stops at the first
// failure, and prints a summary table. Run it before every commit (see AGENTS.md).
import { spawnSync } from 'node:child_process'

const STEPS = [
  ['typecheck', 'tsc -b (app, config, tests; strict)', ['npx', 'tsc', '-b']],
  ['lint', 'oxlint, warnings fail', ['npx', 'oxlint', '--deny-warnings']],
  ['i18n', 'T-01 key parity kk/ru/en', ['npx', 'vitest', 'run', 'tests/unit/i18n.test.ts']],
  ['unit', 'T-01..T-04 unit tests', ['npx', 'vitest', 'run']],
  ['secrets', 'T-24 secret and hygiene scan', ['node', 'scripts/check-secrets.mjs']],
  ['build', 'vite production build', ['npx', 'vite', 'build']],
  ['size', 'T-23 every dist file < 1 MB', ['node', 'scripts/check-size.mjs']],
  ['dist', 'T-25 CSP and asset policy', ['node', 'scripts/check-dist.mjs']],
  ['licences', 'T-33 third-party-licenses.txt up to date', ['node', 'scripts/gen-licenses.mjs', '--check']],
  ['e2e', 'T-05..T-22 browser, a11y, URL tests', ['npx', 'playwright', 'test']],
]

const results = []
const started = Date.now()
for (const [name, what, cmd] of STEPS) {
  console.log(`\n━━━ ${name}: ${what}\n$ ${cmd.join(' ')}`)
  const t0 = Date.now()
  const r = spawnSync(cmd[0], cmd.slice(1), { stdio: 'inherit', shell: process.platform === 'win32' })
  const ok = r.status === 0
  results.push([name, ok, ((Date.now() - t0) / 1000).toFixed(1)])
  if (!ok) break
}

console.log('\n━━━ Summary')
for (const [name, ok, s] of results) console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(10)} ${s.padStart(6)} s`)
const skipped = STEPS.slice(results.length).map(([n]) => n)
if (skipped.length) console.log(`  skipped after failure: ${skipped.join(', ')}`)
const allOk = results.length === STEPS.length && results.every(([, ok]) => ok)
console.log(`\n${allOk ? 'ALL CHECKS PASSED' : 'CHECK FAILED'} in ${((Date.now() - started) / 1000).toFixed(1)} s`)
process.exit(allOk ? 0 : 1)
