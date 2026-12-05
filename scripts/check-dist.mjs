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

console.log(`hosts mentioned in dist: ${[...hosts.keys()].sort().join(', ')}`)
if (problems.length) {
  console.error(`T-25 FAIL:`)
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log('T-25 PASS: CSP complete, no inline script/style, all assets local, no unexpected hosts')
