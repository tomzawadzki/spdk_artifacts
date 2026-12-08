// Build one deck into a single HTML file that opens from file:// with no
// server and no network: for a talk shown offline, or a deck attached to a
// commit or an issue. Run `npm ci` first.
//
//   npm run build:onefile -- <group>/<name> [--out FILE]
//
// The file is _onefile/<group>/<name>/slides.html unless --out says
// otherwise. The scripts, styles and fonts are inside it, and the font
// licenses are in a comment at its end. The same sources build the same
// bytes in any checkout. The presenter view with the notes is
// slides.html#/presenter/1.

import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const root = resolve(import.meta.dirname, '..')
const { values: opts, positionals } = parseArgs({
  allowPositionals: true,
  options: { out: { type: 'string' } },
})
if (positionals.length !== 1) {
  console.error('usage: npm run build:onefile -- <group>/<name> [--out FILE]')
  process.exit(2)
}
const deck = positionals[0].replace(/\/(slides\.md)?$/, '')
const entry = join(root, deck, 'slides.md')
if (!existsSync(entry)) {
  console.error(`build-onefile: no ${entry}`)
  process.exit(2)
}
const out = resolve(opts.out ?? join(root, '_onefile', deck, 'slides.html'))

const dist = mkdtempSync(join(tmpdir(), 'onefile-'))
try {
  // theme/vite.config.ts turns the single-file plugin on.
  const r = spawnSync('npx', ['slidev', 'build', entry, '--base', './', '--router-mode', 'hash', '--out', dist],
    { cwd: root, stdio: 'inherit', env: { ...process.env, SPDK_DECK_ONEFILE: '1' } })
  if (r.status === 0) {
    mkdirSync(dirname(out), { recursive: true })
    copyFileSync(join(dist, 'index.html'), out)
  }
  else {
    process.exitCode = r.status ?? 1
  }
}
finally {
  rmSync(dist, { recursive: true, force: true })
}
if (process.exitCode)
  process.exit()

// Keep a deck under a push limit of 10 MiB per file.
const size = statSync(out).size
console.log(`build-onefile: ${out}, ${(size / 2 ** 20).toFixed(1)} MiB`)
if (size > 10 * 2 ** 20) {
  console.error('build-onefile: over 10 MiB, too big to push')
  process.exit(1)
}
