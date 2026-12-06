// Generates public/third-party-licenses.txt: the licence notices of every third-party package whose
// code or fonts are shipped in dist/ (MIT/ISC/OFL require the notice to travel with the copies).
//   node scripts/gen-licenses.mjs          write the file
//   node scripts/gen-licenses.mjs --check  fail if the file is missing or out of date (T-33)
// The output is plain ASCII so it displays correctly even if the host serves it without a charset.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'public/third-party-licenses.txt'
const SHIPPED = [
  ['react', 'UI library'],
  ['react-dom', 'UI library (DOM renderer)'],
  ['scheduler', 'dependency of react-dom'],
  ['react-router', 'routing'],
  ['react-router-dom', 'routing'],
  ['lucide-react', 'icons (only the icons used are included)'],
  ['@fontsource-variable/inter', 'Inter Variable font files (Latin, Cyrillic, Cyrillic Extended)'],
  ['tailwindcss', 'generated CSS (preflight)'],
]

const ASCII = {
  '©': '(c)', '–': '-', '—': '-', '‘': "'", '’': "'", '“': '"', '”': '"',
  '…': '...', ' ': ' ',
}
const toAscii = (s) => s.replace(/[\u0080-\uffff]/g, (ch) => ASCII[ch] ?? '?')

function licenceText(dir) {
  const file = readdirSync(dir).find((f) => /^licen[cs]e(\.(md|txt))?$/i.test(f))
  if (!file) throw new Error(`no LICENSE file in ${dir}`)
  return readFileSync(join(dir, file), 'utf8').replace(/\r\n/g, '\n').trim()
}

const parts = [
  'Third-party software and fonts used by this website',
  '====================================================',
  '',
  'The website code is MIT-licensed (see LICENSE in the source repository). It includes the',
  'following third-party components, each under its own licence, reproduced in full below.',
  '',
  ...SHIPPED.map(([name, use]) => {
    const pkg = JSON.parse(readFileSync(join('node_modules', name, 'package.json'), 'utf8'))
    return `  - ${name} ${pkg.version} (${pkg.license}) - ${use}`
  }),
  '',
]
for (const [name] of SHIPPED) {
  const dir = join('node_modules', name)
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
  const title = `${name} ${pkg.version} - ${pkg.license}`
  parts.push('', '-'.repeat(78), title, '-'.repeat(78), '', licenceText(dir))
}
const text = toAscii(parts.join('\n')) + '\n'

if (process.argv.includes('--check')) {
  const current = existsSync(OUT) ? readFileSync(OUT, 'utf8') : ''
  if (current !== text) {
    console.error(`T-33 FAIL: ${OUT} is missing or out of date - run: node scripts/gen-licenses.mjs`)
    process.exit(1)
  }
  console.log(`T-33 PASS: ${OUT} matches the installed versions of ${SHIPPED.length} shipped packages`)
} else {
  writeFileSync(OUT, text)
  console.log(`wrote ${OUT} (${SHIPPED.length} packages, ${text.length} bytes)`)
}
