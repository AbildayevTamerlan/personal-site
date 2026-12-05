// T-24 Secret and hygiene scan (NFR-05). Scans every file git would commit (tracked + untracked,
// not ignored) and the build output for keys, tokens, passwords, private keys and e-mail
// addresses, and refuses work-in-progress or archive files in the repository.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const ALLOWED_EMAILS = [/^noreply@anthropic\.com$/i, /^[\w.+-]+@users\.noreply\.github\.com$/i]
const SKIP = [/^package-lock\.json$/, /\.(woff2?|png|jpe?g|gif|ico|webp)$/i]
const FORBIDDEN_FILES = /\.(patch|diff|bundle|zip|pem|key|p12)$|(^|\/)\.env(\.|$)/i

const PATTERNS = [
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['GitHub token', /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{22,})\b/],
  ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['API secret key', /\bsk-(ant-|proj-)?[A-Za-z0-9_-]{24,}/],
  ['JWT', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ['password/secret assignment', /\b(pass(word|wd)?|secret|api[_-]?key|access[_-]?token|auth[_-]?token)\s*[:=]\s*['"][^'"\s]{6,}['"]/i],
  ['credentials in URL', /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@'"]+:[^\s/@'"]+@/i],
]
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean)
const repoFiles = [...git('ls-files'), ...git('ls-files', '--others', '--exclude-standard')]
const walk = (dir) =>
  readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]))
const distFiles = existsSync('dist') ? walk('dist') : []

const problems = []
for (const file of repoFiles) {
  if (FORBIDDEN_FILES.test(file)) problems.push(`${file}: file type must not be in the repository`)
}
let scanned = 0
for (const file of [...new Set([...repoFiles, ...distFiles])]) {
  if (SKIP.some((re) => re.test(file)) || !existsSync(file)) continue
  const text = readFileSync(file, 'utf8')
  scanned++
  for (const [name, re] of PATTERNS) {
    const m = text.match(re)
    if (m) problems.push(`${file}: possible ${name}: "${m[0].slice(0, 12)}…"`)
  }
  for (const m of text.matchAll(EMAIL)) {
    const email = m[0]
    if (/\.(png|svg|js|css|ts|tsx|woff2?)$/i.test(email)) continue // asset names like icon@2x.png
    if (!ALLOWED_EMAILS.some((re) => re.test(email))) problems.push(`${file}: e-mail address "${email}"`)
  }
}

if (problems.length) {
  console.error(`T-24 FAIL: ${problems.length} finding(s) in ${scanned} files`)
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log(`T-24 PASS: no secrets, private e-mails or forbidden files in ${scanned} files`)
