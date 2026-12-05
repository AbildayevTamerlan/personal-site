// T-23 Every file in dist/ must be under the host's 1 MB per-file limit (NFR-06, constraint C-02).
// Also reports the total size and the initial JavaScript (gzip) against the 150 KB budget.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { gzipSync } from 'node:zlib'

const DIST = 'dist'
const LIMIT = 1024 * 1024
const INITIAL_JS_BUDGET = 150 * 1024

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })
}

let files
try {
  files = walk(DIST)
} catch {
  console.error('T-23 FAIL: dist/ not found — run `npm run build` first.')
  process.exit(1)
}

const rows = files.map((f) => ({ file: relative(DIST, f), bytes: statSync(f).size })).sort((a, b) => b.bytes - a.bytes)
const over = rows.filter((r) => r.bytes >= LIMIT)
const total = rows.reduce((s, r) => s + r.bytes, 0)

// Initial JS = scripts referenced from index.html (entry + modulepreload).
const html = readFileSync(join(DIST, 'index.html'), 'utf8')
const initial = [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+\.js)"/g)].map((m) => m[1])
const initialGzip = initial.reduce((s, f) => s + gzipSync(readFileSync(join(DIST, f))).length, 0)

console.log(`dist: ${rows.length} files, ${(total / 1024).toFixed(1)} KB total`)
for (const r of rows.slice(0, 5)) {
  console.log(`  ${(r.bytes / 1024).toFixed(1).padStart(8)} KB  ${r.file}  (${((r.bytes / LIMIT) * 100).toFixed(1)}% of 1 MB)`)
}
console.log(`initial JS (gzip): ${(initialGzip / 1024).toFixed(1)} KB of ${INITIAL_JS_BUDGET / 1024} KB budget`)

if (over.length || initialGzip > INITIAL_JS_BUDGET) {
  for (const r of over) console.error(`T-23 FAIL: ${r.file} is ${r.bytes} bytes (limit ${LIMIT})`)
  if (initialGzip > INITIAL_JS_BUDGET) console.error('T-23 FAIL: initial JS over budget')
  process.exit(1)
}
console.log('T-23 PASS: every file is under 1 MB')
