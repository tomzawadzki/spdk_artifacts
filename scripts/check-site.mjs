// Check the site as GitHub Pages will publish it, before publishing: the committed HEAD, built
// from a clean clone, served under the real URL prefix. Run `npm ci` first (for Playwright).
//
//   npm run check:site -- [<group>/<name> ...] [--keep] [--deps DIR]
//
// 1. Clones this repository at its HEAD commit into a temporary directory, runs
//    `npm ci --ignore-scripts` and `node scripts/build-site.mjs` there. Uncommitted changes are
//    not in the clone: commit the candidate first (the script warns about them).
// 2. Serves the built site at http://127.0.0.1:<port>/spdk_artifacts/, the path Pages uses.
// 3. Checks that every deck of the commit (gerrit/*/slides.md, talks/[<event>/]*/slides.md) was built: the
//    site build leaves out a deck that fails and still succeeds when others build. It also checks that
//    each deck it built has a PDF at <deck>.pdf. The site build leaves the PDF out when the export fails.
// 4. Opens each deck (the ones named, or every deck) in Chromium and steps through it with the
//    right arrow key, frame by frame, from the first slide to the last click of the last slide.
//    The frames to expect, every slide and click, come from Slidev's print view of the deck, as
//    in npm run check; a press that does not reach the next frame is reported where it stopped,
//    and one more press after the last frame must not move the deck.
//    It also reports:
//      - requests that failed, and responses with an HTTP error status
//      - requests to any other host: a published deck loads nothing from the network
//      - console errors and warnings, and page errors
//      - Roboto not loaded once every slide was shown, or any font that failed to load
// 5. Stops the server and removes the clone (--keep leaves it, and prints where).
//
// --deps DIR links DIR/node_modules into the clone instead of running `npm ci` there. npm test
// uses it, to check its own repositories without an install each; a real check leaves it out.
//
// It exits with 1 when the build fails or anything is reported.

import { spawnSync } from 'node:child_process'
import { existsSync, globSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync } from 'node:fs'
import http from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const root = resolve(import.meta.dirname, '..')
const PREFIX = '/spdk_artifacts/'
const { values: opts, positionals: named } = parseArgs({
  allowPositionals: true,
  options: { keep: { type: 'boolean', default: false }, deps: { type: 'string' } },
})

const problems = []
const note = (where, text) => problems.push(`${where}\t${text}`)

function run(cmd, args, cwd, limit = 1200) {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout: limit * 1000, env: { ...process.env, FORCE_COLOR: '0' } })
  return { ok: r.status === 0, out: `${r.stdout ?? ''}${r.stderr ?? ''}` }
}

// 1. The candidate, built from a clean clone.
const head = run('git', ['-C', root, 'rev-parse', 'HEAD'], root).out.trim()
const dirty = run('git', ['-C', root, 'status', '--porcelain', '--', 'gerrit', 'talks', 'theme', 'scripts', 'package.json', 'package-lock.json'], root).out.trim()
if (dirty)
  console.log(`check-site: these changes are not committed, so they are not checked:\n${dirty}`)
const tmp = mkdtempSync(join(tmpdir(), 'check-site-'))
const clean = join(tmp, 'clean')
console.log(`check-site: building ${head.slice(0, 12)} in ${clean}`)
let built = run('git', ['clone', '--quiet', root, clean], tmp)
if (built.ok)
  built = run('git', ['-C', clean, 'checkout', '--quiet', '--detach', head], tmp)
if (built.ok && opts.deps)
  symlinkSync(resolve(opts.deps, 'node_modules'), join(clean, 'node_modules'), 'dir')
else if (built.ok)
  built = run('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], clean)
if (built.ok)
  built = run('node', ['scripts/build-site.mjs'], clean)
if (!built.ok) {
  console.log(built.out)
  note('build', 'the clean clone did not build; see above')
}

// 2. The site, under its prefix.
const site = join(clean, '_site')
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.md': 'text/markdown', '.txt': 'text/plain', '.pdf': 'application/pdf' }
const server = http.createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (!path.startsWith(PREFIX)) {
    res.writeHead(404).end()
    return
  }
  let file = normalize(join(site, path.slice(PREFIX.length)))
  if (!file.startsWith(site)) {
    res.writeHead(403).end()
    return
  }
  if (existsSync(file) && statSync(file).isDirectory())
    file = join(file, 'index.html')
  if (!existsSync(file)) {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' })
  res.end(readFileSync(file))
})
await new Promise(done => server.listen(0, '127.0.0.1', done))
const origin = `http://127.0.0.1:${server.address().port}`

// 3. Every deck of the commit, built.
const intended = built.ok
  ? globSync('{gerrit,talks}/{*,*/*}/slides.md', { cwd: clean }).map(dirname)
      .filter(d => !d.split('/').some(p => /^[._]/.test(p) || p === 'node_modules')).sort()
  : []
const published = intended.filter(d => existsSync(join(site, d, 'index.html')))
for (const d of intended.filter(d => !published.includes(d)))
  note(d, 'did not build: the site build left it out')
for (const d of published) {
  const pdf = join(site, `${d}.pdf`)
  if (!existsSync(pdf) || readFileSync(pdf).subarray(0, 5).toString() !== '%PDF-')
    note(d, `has no PDF: the site build left out ${d}.pdf`)
}
const decks = named.length ? named.map(d => d.replace(/\/$/, '')) : intended
for (const d of decks.filter(d => !intended.includes(d)))
  note(d, 'is not a deck of this commit')

// The frames of a deck, in the order the right arrow key goes through them: every click of
// every slide, from Slidev's print view of the clean clone, as npm run check reads them.
async function expectedFrames(browser, deck) {
  const cli = join(clean, 'node_modules/@slidev/cli/dist/index.mjs')
  const { createServer, resolveOptions } = await import(pathToFileURL(cli).href)
  const options = await resolveOptions({ entry: join(clean, deck, 'slides.md') }, 'export')
  const dev = await createServer(options, { clearScreen: false, logLevel: 'silent', server: { port: 0, strictPort: false } })
  await dev.listen()
  try {
    const page = await browser.newPage()
    await page.goto(`http://localhost:${dev.httpServer.address().port}/?print=clicks#print`, { waitUntil: 'networkidle' })
    await page.locator('.print-slide-container').first().waitFor()
    const ids = await page.$$eval('.print-slide-container', cs => cs.map(c => c.id))
    await page.close()
    return ids.map((id) => {
      const [slide, click] = id.split('-').map(Number)
      return { slide, clicks: click - 1 }
    })
  }
  finally {
    await dev.close()
  }
}
const frameName = f => `slide ${f.slide}${f.clicks ? `, click ${f.clicks}` : ''}`

// 4. Every deck, every slide and click.
const shown = decks.filter(d => published.includes(d))
if (shown.length) {
  const { chromium } = await import('playwright-chromium')
  const browser = await chromium.launch()
  for (const deck of shown) {
    const frames = await expectedFrames(browser, deck)
    const context = await browser.newContext({ viewport: { width: 980, height: 552 }, reducedMotion: 'reduce' })
    const page = await context.newPage()
    const seen = new Set()
    const once = (text) => {
      if (!seen.has(text)) {
        seen.add(text)
        note(deck, text)
      }
    }
    page.on('requestfailed', r => once(`request failed: ${r.url()} (${r.failure()?.errorText})`))
    page.on('response', r => r.status() >= 400 && once(`HTTP ${r.status()}: ${r.url()}`))
    page.on('request', r => !r.url().startsWith(origin) && !/^(data|blob):/.test(r.url()) && once(`request to another host: ${r.url()}`))
    page.on('console', m => ['error', 'warning'].includes(m.type()) && once(`console ${m.type()}: ${m.text().split('\n')[0]}`))
    // Headless Chromium refuses Slidev's wake lock.
    page.on('pageerror', e => !/Wake Lock/.test(e.message) && once(`page error: ${e.message}`))
    const settle = async () => {
      await page.waitForLoadState('networkidle')
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
    }
    await page.goto(`${origin}${PREFIX}${deck}/#/1`, { waitUntil: 'networkidle' })
    await settle()
    // Step frame by frame. Each press must reach the next frame of the print view; one that
    // does not within 10 s means navigation stopped there (a focused input, a script error).
    let reached = 0
    for (let i = 1; i < frames.length; i++) {
      await page.keyboard.press('ArrowRight')
      try {
        await page.waitForFunction(({ slide, clicks }) => {
          const m = /^#\/(\d+)(?:\?(?:.*&)?clicks=(\d+))?/.exec(location.hash)
          return m && Number(m[1]) === slide && Number(m[2] ?? 0) === clicks
        }, frames[i], { timeout: 10000 })
        reached = i
        // Slidev counts a slide's clicks once it has rendered; a press before that skips them.
        await settle()
      }
      catch {
        once(`navigation stopped at ${await page.evaluate(() => location.hash)}; the next frame is ${frameName(frames[i])} (frame ${i + 1} of ${frames.length})`)
        break
      }
    }
    // Past the last frame, the key must change nothing. A frame the print view does not have
    // (a click that only the built deck renders) would otherwise go unseen.
    if (reached === frames.length - 1) {
      const last = await page.evaluate(() => location.hash)
      await page.keyboard.press('ArrowRight')
      await settle()
      const after = await page.evaluate(() => location.hash)
      if (after !== last)
        once(`navigation went on past the last frame, ${frameName(frames.at(-1))}, to ${after}`)
    }
    // A font loads when a slide first uses it, so this comes after every slide was shown.
    await page.evaluate(() => document.fonts.ready)
    // Roboto is in every deck; Roboto Mono loads only where a slide has code.
    const fonts = await page.evaluate(() => [...document.fonts].map(f => ({ family: f.family.replace(/"/g, ''), status: f.status })))
    if (!fonts.some(f => f.family === 'Roboto' && f.status === 'loaded'))
      once('font not loaded: Roboto')
    for (const f of fonts.filter(f => f.status === 'error'))
      once(`font failed to load: ${f.family}`)
    console.log(`check-site: ${deck}: ${new Set(frames.map(f => f.slide)).size} slides, ${reached + 1} of ${frames.length} frames reached`)
    await context.close()
  }
  await browser.close()
}

// 5. Clean up.
server.close()
if (opts.keep)
  console.log(`check-site: kept ${clean}`)
else
  rmSync(tmp, { recursive: true, force: true })

console.log(problems.length ? problems.join('\n') : 'check-site: no problems')
process.exit(problems.length ? 1 : 0)
