// T-25 Built-output policy (NFR-04, NFR-05): the Content-Security-Policy meta tag is present with
// every required directive, index.html has no inline script or style, every asset is local, and
// the bundle mentions no external host outside a short allowlist (no CDNs, fonts or analytics).
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DIST = 'dist'
const REQUIRED_CSP = {
  'default-src': "'self'",
  'img-src': "'self' data:",
  'object-src': "'none'",
  'base-uri': "'self'",
  'form-action': "'none'",
}
// Hosts that may appear as text: profile links, SVG namespace, and error-message URLs
// inside React, React Router and Tailwind. None of them is loaded at runtime (the CSP forbids it).
const ALLOWED_HOSTS = new Set([
  'github.com', 'www.linkedin.com', 'www.w3.org', 'react.dev', 'reactrouter.com', 'tailwindcss.com', 'localhost',
])

const problems = []
const html = readFileSync(join(DIST, 'index.html'), 'utf8')

const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)
if (!csp) problems.push('index.html: Content-Security-Policy meta tag missing')
else {
  const directives = Object.fromEntries(
    csp[1].split(';').map((d) => d.trim()).filter(Boolean).map((d) => [d.split(/\s+/)[0], d.split(/\s+/).slice(1).join(' ')]),
  )
  for (const [name, value] of Object.entries(REQUIRED_CSP)) {
    if (directives[name] !== value) problems.push(`CSP: ${name} should be "${value}", is "${directives[name] ?? 'missing'}"`)
  }
  if (/unsafe-inline|unsafe-eval|\*/.test(csp[1])) problems.push('CSP: must not allow unsafe-inline, unsafe-eval or *')
}
if (!/<meta charset="UTF-8"/i.test(html)) problems.push('index.html: <meta charset="UTF-8"> missing')
if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(html)) problems.push('index.html: inline <script> found')
if (/\son[a-z]+=/i.test(html)) problems.push('index.html: inline event handler found')
if (/\sstyle=/i.test(html)) problems.push('index.html: inline style attribute found')
for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (!m[1].startsWith('./')) problems.push(`index.html: non-local reference ${m[1]}`)
}

const walk = (dir) =>
  readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]))
const hosts = new Map()
for (const file of walk(DIST).filter((f) => /\.(html|js|css|svg)$/.test(f))) {
  const text = readFileSync(file, 'utf8')
  if (file.endsWith('.css') && /@import|url\(\s*['"]?https?:/i.test(text)) problems.push(`${file}: remote @import/url()`)
  for (const m of text.matchAll(/https?:\/\/([a-zA-Z0-9.-]+)/g)) hosts.set(m[1], (hosts.get(m[1]) ?? 0) + 1)
}
for (const host of hosts.keys()) if (!ALLOWED_HOSTS.has(host)) problems.push(`external host in bundle: ${host}`)

// T-34 .htaccess (review-4, revisited in v1.0.0): present, small, only the approved directives,
// and index.html (only) sent with Cache-Control: no-cache.
const HTACCESS = join(DIST, '.htaccess')
const ALLOWED_LINES = [
  /^<IfModule mod_(rewrite|headers)\.c>$/,
  /^<\/IfModule>$/,
  /^RewriteEngine On$/,
  /^RewriteCond %\{HTTP:X-Forwarded-Proto\} !https$/,
  /^RewriteCond %\{HTTPS\} off$/,
  /^RewriteRule \(\.\*\) https:\/\/%\{HTTP_HOST\}%\{REQUEST_URI\} \[L,R=301\]$/,
  /^Header always set X-Content-Type-Options "nosniff"$/,
  /^Header always set Referrer-Policy "no-referrer"$/,
  /^Header always set X-Frame-Options "DENY"$/,
  /^Header always set Content-Security-Policy "frame-ancestors 'none'"$/,
  /^<FilesMatch "\^index\\\.html\$">$/,
  /^<\/FilesMatch>$/,
  /^Header always set Cache-Control "no-cache"$/,
]
const REQUIRED_HEADERS = ['X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options', 'Content-Security-Policy']
let htaccess = ''
try {
  htaccess = readFileSync(HTACCESS, 'utf8')
} catch {
  problems.push('T-34: dist/.htaccess missing (is it in public/?)')
}
if (htaccess) {
  if (Buffer.byteLength(htaccess) > 10 * 1024) problems.push('T-34: .htaccess over the 10 KB host limit')
  const directives = htaccess.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
  for (const line of directives) {
    if (!ALLOWED_LINES.some((re) => re.test(line))) problems.push(`T-34: .htaccess directive not in the approved minimal set: ${line}`)
  }
  for (const h of REQUIRED_HEADERS) if (!htaccess.includes(`Header always set ${h} `)) problems.push(`T-34: .htaccess missing ${h}`)
  if (!htaccess.includes('RewriteRule')) problems.push('T-34: .htaccess missing the HTTPS redirect')
  // index.html must not be cached without revalidation (host default is 30 days), and the rule
  // must apply to index.html only: exactly one FilesMatch block, holding exactly that header.
  const fm = htaccess.match(/<FilesMatch "\^index\\\.html\$">\s*\n\s*Header always set Cache-Control "no-cache"\s*\n\s*<\/FilesMatch>/g)
  if (!fm || fm.length !== 1) problems.push('T-34: .htaccess needs exactly one <FilesMatch "^index\\.html$"> block with Cache-Control "no-cache"')
  if (directives.filter((l) => l.startsWith('Header always set Cache-Control')).length !== 1)
    problems.push('T-34: Cache-Control may only be set once, for index.html')
  if (directives.filter((l) => l.startsWith('<FilesMatch')).length !== directives.filter((l) => l === '</FilesMatch>').length)
    problems.push('T-34: unbalanced <FilesMatch> blocks')
  const opens = directives.filter((l) => l.startsWith('<IfModule')).length
  if (opens !== directives.filter((l) => l === '</IfModule>').length) problems.push('T-34: unbalanced <IfModule> blocks')
}

console.log(`hosts mentioned in dist: ${[...hosts.keys()].sort().join(', ')}`)
if (problems.length) {
  console.error(`T-25/T-34 FAIL:`)
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log('T-25 PASS: CSP complete, no inline script/style, all assets local, no unexpected hosts')
console.log('T-34 PASS: .htaccess present, under 10 KB, only the approved directives, index.html no-cache')
