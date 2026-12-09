// Build each deck at gerrit/<name>/slides.md or talks/[<event>/]<name>/slides.md into
// _site/<group>/[<event>/]<name>/, export it with `slidev export` to
// _site/<group>/[<event>/]<name>.pdf, and write _site/index.html with the tree
// of every deck and an index.html in each directory above a deck with its part
// of the tree.
// Run `npm ci` and `npx playwright install chromium` first.
//
// The decks build in parallel, one for each CPU. The exports run one at a time
// after that, because the dev server of each export uses the same Vite cache in
// node_modules/.vite and a second server would replace the files of the first.
//
// The script reports a deck that fails to build and leaves it out. It reports
// a deck whose export fails and publishes it without a PDF. If every deck
// fails to build, it exits with an error so the workflow does not deploy.

import { spawn } from 'node:child_process'
import { copyFileSync, globSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { availableParallelism } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const site = join(root, '_site')

// Review decks are in gerrit/, talks in talks/. GitHub Pages leaves out
// directories that start with a dot.
const decks = globSync('{gerrit,talks}/{*,*/*}/slides.md', { cwd: root })
  .map(dirname)
  .filter((d) => !d.split('/').some((p) => /^[._]/.test(p) || p === 'node_modules'))
  .sort()

rmSync(site, { recursive: true, force: true })
mkdirSync(site, { recursive: true })

const slidev = join(root, 'node_modules', '.bin', 'slidev')
const annotate = (title, deck) => `::error title=${title}::${deck.replace(/%/g, '%25')}\n`

// Run slidev and print its output in one piece when it exits, so that the
// output of parallel runs does not interleave. Resolves to true on exit code 0.
function run(deck, args) {
  return new Promise((done) => {
    const log = [`--- slidev ${args[0]} ${deck}\n`]
    const child = spawn(slidev, args, { cwd: root, env: { ...process.env, FORCE_COLOR: '0' } })
    child.stdout.on('data', (d) => log.push(d))
    child.stderr.on('data', (d) => log.push(d))
    child.on('error', (e) => log.push(`${e.message}\n`))
    child.on('close', (code) => {
      process.stdout.write(log.join(''))
      done(code === 0)
    })
  })
}

// A relative base and hash routing make a deck work under any URL path.
const built = []
const queue = [...decks]
await Promise.all(Array.from({ length: Math.min(availableParallelism(), decks.length) }, async () => {
  for (let deck; (deck = queue.shift());) {
    const out = join(site, deck)
    if (await run(deck, ['build', join(deck, 'slides.md'), '--base', './', '--router-mode', 'hash', '--out', out])) {
      built.push(deck)
    } else {
      rmSync(out, { recursive: true, force: true })
      process.stdout.write(annotate('Deck build failed', deck))
    }
  }
}))
built.sort()

// The PDF of talks/my-talk/ is talks/my-talk.pdf, one page for each slide at its
// last click. The options override an `export:` block in the deck's headmatter.
const pdfs = new Set()
for (const deck of built) {
  if (await run(deck, ['export', join(deck, 'slides.md'), '--output', join(site, `${deck}.pdf`),
    '--format', 'pdf', '--with-clicks', 'false']))
    pdfs.add(deck)
  else
    process.stdout.write(annotate('PDF export failed', deck))
}

// The indexes: _site/index.html is the tree of every deck, and each directory
// above a deck (talks/, talks/devmeetup_26/) gets an index.html with its part
// of the tree. They are made from the paths alone, so a new deck needs nothing
// here. Links are relative, so the site works under any URL path. The colours
// and fonts are the theme's (theme/styles/spdk.css); the fonts ship with the
// site.
const require = createRequire(import.meta.url)
mkdirSync(join(site, 'fonts'), { recursive: true })
for (const [font, weight] of [['roboto', 700], ['roboto-mono', 400]]) {
  copyFileSync(require.resolve(`@fontsource/${font}/files/${font}-latin-${weight}-normal.woff2`),
    join(site, 'fonts', `${font}-${weight}.woff2`))
  copyFileSync(require.resolve(`@fontsource/${font}/LICENSE`), join(site, 'fonts', `${font}-LICENSE.txt`))
}

const html = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const href = (path) => path.split('/').map(encodeURIComponent).join('/') + '/'

// A directory is a node with its directories and its decks, in name order.
const tree = { path: '', dirs: new Map(), decks: [] }
for (const deck of built) {
  let node = tree
  for (const part of deck.split('/').slice(0, -1)) {
    if (!node.dirs.has(part))
      node.dirs.set(part, { path: `${node.path}${part}/`, dirs: new Map(), decks: [] })
    node = node.dirs.get(part)
  }
  node.decks.push(deck)
}

// The directories under a node, each with its own tree, then its decks.
// `up` leads from the page to the top of the site.
const list = (node, up) => `<ul>
${[...node.dirs].map(([name, dir]) => `<li><a href="${up}${href(dir.path.slice(0, -1))}">${html(name)}/</a>
${list(dir, up)}</li>`).join('\n')}
${node.decks.map((d) => `<li><a href="${up}${href(d)}">${html(d.split('/').at(-1))}</a>${pdfs.has(d)
  ? ` <a class="pdf" href="${up}${href(d).slice(0, -1)}.pdf">[pdf]</a>` : ''}</li>`).join('\n')}
</ul>`

function page(node) {
  const parts = node.path.split('/').slice(0, -1)
  const up = '../'.repeat(parts.length)
  // The heading is the path, each directory above this one a link to its index.
  const heading = [`SPDK artifacts`, ...parts.map((p) => `${html(p)}/`)]
    .map((name, i) => i < parts.length ? `<a href="${'../'.repeat(parts.length - i)}">${name}</a>` : name)
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${html(`SPDK artifacts ${node.path}`.trim())}</title>
<style>
@font-face { font-family: Roboto; font-weight: 700; src: url(${up}fonts/roboto-700.woff2); }
@font-face { font-family: "Roboto Mono"; src: url(${up}fonts/roboto-mono-400.woff2); }
body { font: 16px/1.6 Roboto, sans-serif; color: #212529; max-width: 46rem; margin: 3rem auto; padding: 0 1.5rem; }
h1 { color: #2b497d; font-size: 2rem; letter-spacing: -0.01em; }
a { color: #2b497d; text-decoration: none; }
a:hover { text-decoration: underline; }
a.pdf { color: #5c636a; font-size: 0.85em; }
ul { list-style: none; padding: 0; font-family: "Roboto Mono", monospace; }
ul ul { margin: 0.2rem 0 0.8rem 0.45rem; padding-left: 1.1rem; border-left: 1px solid #dee2e6; }
</style>
</head>
<body>
<h1>${heading[0]}${parts.length ? ` › ${heading.slice(1).join('')}` : ''}</h1>
${built.length ? list(node, up) : '<p>No decks yet.</p>'}
</body>
</html>
`
}

// Every directory above a deck gets a page, unless it is a deck itself; the
// top one is the site's index.
function pages(node) {
  if (!built.includes(node.path.slice(0, -1)))
    writeFileSync(join(site, node.path, 'index.html'), page(node))
  node.dirs.forEach(pages)
}
pages(tree)

console.log(`built ${built.length} of ${decks.length} deck(s), ${pdfs.size} with a PDF`)
// Set exitCode rather than call exit(), which can cut off output still going to a pipe.
if (decks.length > 0 && built.length === 0)
  process.exitCode = 1
