// Build each deck at <group>/<name>/slides.md into _site/<group>/<name>/ and
// write _site/index.html with a link to each deck. Run `npm ci` first.
//
// The script reports a deck that fails to build and leaves it out. If every
// deck fails, it exits with an error so the workflow does not deploy.

import { execFileSync } from 'node:child_process'
import { globSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const site = join(root, '_site')

// GitHub Pages leaves out directories that start with a dot.
const decks = globSync('*/*/slides.md', { cwd: root })
  .map(dirname)
  .filter((d) => !d.split('/').some((p) => /^[._]/.test(p) || p === 'node_modules'))
  .sort()

rmSync(site, { recursive: true, force: true })
mkdirSync(site, { recursive: true })

const built = []
for (const deck of decks) {
  const out = join(site, deck)
  try {
    // A relative base and hash routing make the deck work under any URL path.
    execFileSync('npx', ['slidev', 'build', join(deck, 'slides.md'),
      '--base', './', '--router-mode', 'hash', '--out', out], { cwd: root, stdio: 'inherit' })
    built.push(deck)
  } catch {
    rmSync(out, { recursive: true, force: true })
    console.log(`::error title=Deck build failed::${deck.replace(/%/g, '%25')}`)
  }
}

const html = (s) => s.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`)
const items = built.map((d) => `    <li><a href="./${d.split('/').map(encodeURIComponent).join('/')}/">${html(d)}</a></li>`)
writeFileSync(join(site, 'index.html'), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SPDK artifacts</title>
  <style>
    body { font: 16px/1.5 system-ui, sans-serif; color: #212529; max-width: 40rem; margin: 3rem auto; padding: 0 1.25rem; }
    a { color: #2b497d; }
  </style>
</head>
<body>
  <h1>SPDK artifacts</h1>
  <ul>
${items.join('\n') || '    <li>No decks yet.</li>'}
  </ul>
</body>
</html>
`)

console.log(`built ${built.length} of ${decks.length} deck(s)`)
if (decks.length > 0 && built.length === 0)
  process.exit(1)
