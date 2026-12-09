// Check one deck: build it, render every slide, and look for what a reader
// would trip over. Run `npm ci` first.
//
//   npm run check -- <group>/<name> [--out DIR] [--no-build] [--no-clicks] [--strict]
//
// 1. Builds the deck as Pages does. `slidev export` reports success even when
//    a slide fails to compile, so the build log is checked too.
// 2. Starts Slidev's export server (the one `slidev export` uses) and renders
//    the print view with Playwright's Chromium:
//      final/NNN.png       each slide at its last click, as an export without
//                          clicks shows it
//      clicks/NNN-CC.png   each click of each slide (CC counts from 01)
//      grey/NNN.png        final frames in greyscale, without CSS backgrounds,
//                          with print media, like a black and white print:
//                          what a style keeps to the screen (the mark on the
//                          newest step) is not there; final/ is the screen view
//      sheet.png           a contact sheet of the final frames
// 3. Reports, in report.txt, for the final frames and every click frame:
//      - console errors and warnings, and page errors (in full in console.txt)
//      - text, images, drawings and frames that run off the slide
//      - text, an image or an SVG shape (with its stroke) that an element
//        with overflow other than visible clips on that axis, such as a title
//        cut off with an ellipsis, a label wider than its box, or a shape
//        outside the viewport of its <svg> or of a nested one
//      - anything that overlaps the source line or the section track
//      - an element with position: fixed, which in a slide is mostly a class named like a
//        UnoCSS utility (`fixed`)
//      - elements marked data-stable="<name>" whose box differs between
//        the slides that share the name (final frames)
//      - runs of text smaller than 14 px on the 980 px wide slide, in HTML and SVG,
//        except the source line and the slide furniture (see SMALL_OK), and in a talk
//        (a deck with data/talk.ts) text in a figure smaller than 18 px (see FIGURE);
//        a warning, which fails the check only with --strict; the report has one line
//        for each slide of a talk with figure text under 18 px
//      - text that fades in that print: painted HTML text whose colour, with its opacity, has
//        under 3:1 contrast with the white page once backgrounds are gone, such as white text
//        on a coloured box; furniture included, as a print loses it too; a warning, which
//        fails the check only with --strict
//    Text is measured where it is drawn, not by the box of its element.
//
// The output goes to _check/<group>/<name>/ unless --out says otherwise. That
// directory belongs to the check: it replaces its outputs there (final/,
// clicks/, grey/, dist/ and the files above, whatever they hold), and
// refuses a directory with other files in it that a check did not make.
// It exits with 1 when the build fails or a problem is reported, and with 0
// when there are only warnings.

import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const root = resolve(import.meta.dirname, '..')
const { values: opts, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    'out': { type: 'string' },
    'no-build': { type: 'boolean', default: false },
    'no-clicks': { type: 'boolean', default: false },
    'strict': { type: 'boolean', default: false },
  },
})
if (positionals.length !== 1) {
  console.error('usage: npm run check -- <group>/<name> [--out DIR] [--no-build] [--no-clicks] [--strict]')
  process.exit(2)
}
const deck = positionals[0].replace(/\/(slides\.md)?$/, '')
const entry = join(root, deck, 'slides.md')
if (!existsSync(entry)) {
  console.error(`check-deck: no ${entry}`)
  process.exit(2)
}
// The output directory, which a marker file says belongs to the check. A
// check replaces its own outputs there, and refuses a directory with other
// files that a check did not make.
const out = resolve(opts.out ?? join(root, '_check', deck))
const MARK = '.check-deck'
const OUTPUTS = [MARK, 'final', 'clicks', 'grey', 'dist', 'sheet.png', 'report.txt', 'console.txt', 'build.log']
if (existsSync(out)) {
  const entries = readdirSync(out)
  if (entries.length && !entries.includes(MARK)) {
    console.error(`check-deck: ${out} has files that a check did not write; give another --out`)
    process.exit(2)
  }
  for (const name of OUTPUTS)
    rmSync(join(out, name), { recursive: true, force: true })
}
for (const d of ['final', 'clicks', 'grey'])
  mkdirSync(join(out, d), { recursive: true })
writeFileSync(join(out, MARK), 'Written by scripts/check-deck.mjs, which replaces only its own files here.\n')

// Text below this size, in px of the 980 px wide slide, is reported.
const MIN_TEXT = 14
// The source line and the slide furniture are small on purpose: they are read
// last, or not at all. Anything else marks itself with data-small-ok.
const SMALL_OK = '.src, .section-track, .variant-tabs, .proposed, .slidev-page-num, [data-small-ok]'
// A talk is read from the back of a room, so the text in its figures has a higher minimum.
// A figure is an SVG drawing, or an element that marks itself with data-figure.
const MIN_FIGURE = existsSync(join(root, deck, 'data', 'talk.ts')) ? 18 : MIN_TEXT
const FIGURE = 'svg, [data-figure]'

const problems = []
const note = (kind, where, text) => problems.push({ kind, where, text })
// Small text is a warning: it does not fail the check unless --strict.
const warnings = []
const warn = (kind, where, text) => warnings.push({ kind, where, text })

// 1. The build

function run(cmd, args, log) {
  return new Promise((done) => {
    const child = spawn(cmd, args, { cwd: root, env: { ...process.env, FORCE_COLOR: '0' } })
    let text = ''
    child.stdout.on('data', (d) => { text += d })
    child.stderr.on('data', (d) => { text += d })
    child.on('close', (code) => {
      writeFileSync(log, text)
      done({ code, text })
    })
  })
}

if (!opts['no-build']) {
  console.log(`check-deck: building ${deck}`)
  const { code, text } = await run('npx', ['slidev', 'build', entry, '--base', './',
    '--router-mode', 'hash', '--out', join(out, 'dist')], join(out, 'build.log'))
  if (code !== 0)
    note('build', deck, `slidev build exited with ${code}, see build.log`)
  // eslint-disable-next-line no-control-regex
  for (const line of text.replace(/\x1B\[[0-9;]*m/g, '').split('\n')) {
    if (/\b(error|failed)\b/i.test(line) && !/\b0 errors?\b/i.test(line))
      note('build', deck, line.trim())
  }
}

// 2. Rendering

const { createServer, resolveOptions } = await import('@slidev/cli')
const { chromium } = await import('playwright-chromium')

const viteErrors = []
const options = await resolveOptions({ entry }, 'export')
const server = await createServer(options, {
  clearScreen: false,
  logLevel: 'warn',
  customLogger: {
    info() {}, warnOnce() {}, clearScreen() {}, hasErrorLogged: () => false, hasWarned: false,
    warn: (m) => viteErrors.push(`warning: ${m}`),
    error: (m) => viteErrors.push(`error: ${m}`),
  },
  server: { port: 0, strictPort: false },
})
await server.listen()
const port = server.httpServer.address().port
const { canvasWidth, aspectRatio } = options.data.config
const width = canvasWidth
const height = Math.round(canvasWidth / aspectRatio)

const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width, height },
  deviceScaleFactor: 2,
  reducedMotion: 'reduce',
})
const page = await context.newPage()
const consoleSeen = new Map()
page.on('console', (m) => {
  if (!['error', 'warning'].includes(m.type()))
    return
  const key = `${m.type()}: ${m.text()}`
  consoleSeen.set(key, (consoleSeen.get(key) ?? 0) + 1)
})
page.on('pageerror', (e) => {
  const key = `page error: ${e.message}`
  consoleSeen.set(key, (consoleSeen.get(key) ?? 0) + 1)
})

async function openPrint(mode) {
  await page.goto(`http://localhost:${port}/?print=${mode}#print`, { waitUntil: 'networkidle' })
  await page.locator('.print-slide-container').first().waitFor()
  await page.waitForFunction(() => !document.querySelector('.slidev-slide-loading'))
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
  return page.locator('.print-slide-container')
}

async function shoot(containers, dir, name) {
  const n = await containers.count()
  const files = []
  for (let i = 0; i < n; i++) {
    const c = containers.nth(i)
    const id = await c.getAttribute('id')
    const file = join(dir, `${name(id)}.png`)
    await c.screenshot({ path: file })
    files.push({ id, file })
  }
  return files
}

const slideNo = (id) => id.split('-')[0]

// Final frames, and the checks of the DOM.
let containers = await openPrint('true')
const finals = await shoot(containers, join(out, 'final'), slideNo)
console.log(`check-deck: ${finals.length} slides`)

// The checks of the DOM, run on the final frames and on every click frame.
// Text is measured where it is drawn, as DOM ranges, not by its element's box.
function inspect({ MIN_TEXT, MIN_FIGURE, FIGURE, SMALL_OK }) {
  const found = { items: [], stable: {} }
  const add = (kind, c, text) => found.items.push({ kind, id: c.id, text })
  const short = (t) => {
    t = t.replace(/\s+/g, ' ').trim()
    return t.length > 50 ? `${t.slice(0, 47)}...` : t
  }
  const seen = { opacityProperty: true, visibilityProperty: true }
  const union = (rs) => ({
    left: Math.min(...rs.map(r => r.left)),
    top: Math.min(...rs.map(r => r.top)),
    right: Math.max(...rs.map(r => r.right)),
    bottom: Math.max(...rs.map(r => r.bottom)),
  })
  const meets = (a, b, d) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > d
    && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > d

  for (const c of document.querySelectorAll('.print-slide-container')) {
    const box = c.getBoundingClientRect()
    const scale = box.width / c.offsetWidth
    const tol = scale // 1 px of the slide
    if (c.querySelector('.slidev-slide-error, vite-error-overlay'))
      add('render', c, 'the slide shows an error instead of its content')

    // The source line and the section track: nothing else may overlap them.
    const keep = [...c.querySelectorAll('.src, .section-track')]
      .filter(k => k.checkVisibility(seen))
      .map(k => ({ k, r: k.getBoundingClientRect(), what: k.classList.contains('src') ? 'the source line' : 'the section track' }))

    // The area that an element with overflow other than visible shows.
    const clipOf = (a) => {
      // A nested <svg> clips to its viewport: x, y, width and height in the
      // user space of its parent, taken to the screen.
      if (a instanceof SVGSVGElement && a.ownerSVGElement) {
        const m = a.parentNode.getScreenCTM()
        const x = a.x.baseVal.value
        const y = a.y.baseVal.value
        const p = [[x, y], [x + a.width.baseVal.value, y + a.height.baseVal.value]]
          .map(([px, py]) => new DOMPoint(px, py).matrixTransform(m))
        return { left: Math.min(p[0].x, p[1].x), top: Math.min(p[0].y, p[1].y), right: Math.max(p[0].x, p[1].x), bottom: Math.max(p[0].y, p[1].y) }
      }
      const r = a.getBoundingClientRect()
      if (a instanceof SVGElement)
        return r
      const k = a.offsetWidth ? r.width / a.offsetWidth : scale
      const left = r.left + a.clientLeft * k
      const top = r.top + a.clientTop * k
      return { left, top, right: left + a.clientWidth * k, bottom: top + a.clientHeight * k }
    }
    // The ancestors that clip, and on which axis: overflow-x: visible with
    // overflow-y: clip clips only vertically. Inside an SVG drawing only
    // <svg> elements clip, nested ones too.
    // The scale CSS gives an element inside the slide: the transforms and zoom of it and of
    // its ancestors up to the slide.
    // The vertical scale of text on the slide: the glyphs' height, which a squashed scaleY()
    // shrinks even when the width stays. transform holds scale(), scaleY() and matrix();
    // the scale property is apart from it, "x" or "x y".
    const cssScale = (el) => {
      let k = 1
      for (let a = el; a && a !== c; a = a.parentElement) {
        const cs = getComputedStyle(a)
        if (cs.transform && cs.transform !== 'none') {
          const m = new DOMMatrix(cs.transform)
          k *= Math.hypot(m.c, m.d)
        }
        if (cs.scale && cs.scale !== 'none') {
          const [x, y = x] = cs.scale.split(/\s+/).map(parseFloat)
          k *= Math.abs(y)
        }
        const zoom = parseFloat(cs.zoom)
        if (zoom && zoom !== 1)
          k *= zoom
      }
      return k
    }
    const clippers = (el) => {
      const list = []
      for (let a = el; a && a !== c; a = a.parentElement) {
        if (a instanceof SVGElement && !(a instanceof SVGSVGElement))
          continue
        const cs = getComputedStyle(a)
        const x = cs.overflowX !== 'visible'
        const y = cs.overflowY !== 'visible'
        if (x || y)
          list.push({ a, x, y })
      }
      return list
    }

    // What to measure: each run of text, and each image, drawing or frame.
    const items = []
    const walk = document.createTreeWalker(c, NodeFilter.SHOW_TEXT)
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement
      if (!n.textContent.trim() || !el || !el.checkVisibility(seen) || el.closest('style, script, title, desc'))
        continue
      const range = document.createRange()
      range.selectNodeContents(n)
      let rects = [...range.getClientRects()].filter(r => r.width && r.height)
      if (!rects.length && el instanceof SVGElement)
        rects = [el.getBoundingClientRect()].filter(r => r.width && r.height)
      if (!rects.length)
        continue
      items.push({ el, from: el, run: true, rects, r: union(rects), text: short(n.textContent) })
    }
    for (const el of c.querySelectorAll('img, svg, canvas, video, iframe, object')) {
      if ((el instanceof SVGElement && el.ownerSVGElement) || !el.checkVisibility(seen))
        continue
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height)
        continue
      const name = el.getAttribute('alt') || el.getAttribute('aria-label') || el.getAttribute('src') || ''
      items.push({ el, from: el.parentElement, rects: [r], r, text: `<${el.tagName.toLowerCase()}>${name ? ` ${short(name)}` : ''}` })
    }
    // The shapes an <svg> paints, against its viewport. What sits in defs,
    // markers, patterns, masks and clip paths is not painted where it is.
    const SHAPES = 'rect, circle, ellipse, line, polyline, polygon, path, image, use, foreignObject'
    for (const el of c.querySelectorAll(`svg :is(${SHAPES})`)) {
      if (el.closest('defs, marker, pattern, mask, clipPath, symbol') || !el.checkVisibility(seen))
        continue
      let r = el.getBoundingClientRect()
      if (!r.width && !r.height)
        continue
      // The box leaves out the stroke; half of it lies outside the shape.
      const cs = getComputedStyle(el)
      if (cs.stroke !== 'none' && el.getScreenCTM) {
        const m = el.getScreenCTM()
        const half = parseFloat(cs.strokeWidth) / 2 * Math.hypot(m.a, m.b)
        if (half > 0)
          r = { left: r.left - half, top: r.top - half, right: r.right + half, bottom: r.bottom + half }
      }
      items.push({ el, from: el, shape: true, rects: [r], r, text: `<${el.tagName}> in <svg>${el.closest('svg').getAttribute('aria-label') ? ` ${short(el.closest('svg').getAttribute('aria-label'))}` : ''}` })
    }

    for (const it of items) {
      const { el, r } = it
      if (r.left < box.left - tol || r.top < box.top - tol || r.right > box.right + tol || r.bottom > box.bottom + tol) {
        add('off the slide', c, it.text)
      }
      else {
        for (const { a, x, y } of it.from ? clippers(it.from) : []) {
          const v = clipOf(a)
          if ((x && (r.left < v.left - tol || r.right > v.right + tol)) || (y && (r.top < v.top - tol || r.bottom > v.bottom + tol))) {
            add('cut off', c, it.text)
            break
          }
        }
      }
      if (!it.shape && !el.closest('.src, .section-track')) {
        for (const { k, r: kr, what } of keep) {
          if (!el.contains(k) && it.rects.some(x => meets(x, kr, tol)))
            add('overlap', c, `${it.text} overlaps ${what}`)
        }
      }
      // Font size: runs of text only, not shapes or images.
      if (it.run && !el.closest(SMALL_OK)) {
        // SVG text: the drawn height against the user-space box gives the scale on screen,
        // which the slide's own scale is then taken out of. HTML text: the CSS transforms
        // and zoom between it and the slide. (A width ratio is no good: offsetWidth is
        // rounded, so a short word at exactly 14 px measured 13.9.)
        let px = parseFloat(getComputedStyle(el).fontSize)
        if (el instanceof SVGElement && el.getBBox) {
          const b = el.getBBox()
          px *= (b.height ? el.getBoundingClientRect().height / b.height : 1) / scale
        }
        else {
          px *= cssScale(el)
        }
        const figure = MIN_FIGURE > MIN_TEXT && el.closest(FIGURE)
        if (px < (figure ? MIN_FIGURE : MIN_TEXT) - 0.05)
          add('small text', c, `${Math.round(px * 10) / 10} px${figure && px >= MIN_TEXT - 0.05 ? `, under ${MIN_FIGURE} px in a figure of a talk` : ''}: ${it.text}`)
      }
    }

    // Inside a slide nothing is position: fixed on purpose. A class named like a UnoCSS
    // utility (fixed, absolute, hidden, flex...) gets that utility's CSS without a word.
    for (const el of c.querySelectorAll('*')) {
      if (getComputedStyle(el).position === 'fixed' && el.checkVisibility(seen))
        add('fixed', c, `<${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? ` class="${short(el.className)}"` : ''}> is position: fixed; a class named like a UnoCSS utility?`)
    }

    for (const el of c.querySelectorAll('[data-stable]')) {
      if (!el.checkVisibility(seen))
        continue
      const r = el.getBoundingClientRect()
      ;(found.stable[el.getAttribute('data-stable')] ??= []).push({
        id: c.id,
        x: (r.left - box.left) / scale,
        y: (r.top - box.top) / scale,
        w: r.width / scale,
        h: r.height / scale,
      })
    }
  }
  return found
}

// Container ids are NNN-CC: the slide, and the click counted from 01.
const where = (id, final) => final ? `slide ${Number(slideNo(id))}` : `slide ${Number(slideNo(id))}, click ${Number(id.split('-')[1]) - 1}`
const reported = new Set()
function report(found, final) {
  for (const { kind, id, text } of found.items) {
    // A defect of the final frame is reported once, not again for each click.
    const key = `${kind}\t${slideNo(id)}\t${text}`
    if (reported.has(key))
      continue
    reported.add(key)
    ;(['small text', 'faint in print'].includes(kind) && !opts.strict ? warn : note)(kind, where(id, final), text)
  }
}

const dom = await page.evaluate(inspect, { MIN_TEXT, MIN_FIGURE, FIGURE, SMALL_OK })
report(dom, true)
for (const [name, boxes] of Object.entries(dom.stable)) {
  const ref = boxes[0]
  for (const b of boxes.slice(1)) {
    const d = Math.max(...['x', 'y', 'w', 'h'].map(k => Math.abs(b[k] - ref[k])))
    if (d > 0.5)
      note('moved', where(b.id, true), `data-stable="${name}" differs from slide ${Number(slideNo(ref.id))} by ${d.toFixed(1)} px`)
  }
}

// Greyscale, without backgrounds, as a black and white print without
// background graphics shows it: print media, so styles kept to the screen
// drop out. SVG fills stay, as they do in print.
await page.emulateMedia({ media: 'print' })
await page.addStyleTag({ content: `
  .print-slide-container { filter: grayscale(1); }
  .print-slide-container *:not(svg *) { background-color: transparent !important; background-image: none !important; }
  .print-slide-container { background: #fff !important; }
  /* For the faint text check: every element can be hit, so a point that misses its text was clipped. */
  .print-slide-container * { pointer-events: auto !important; }
` })
await page.waitForTimeout(200)
await shoot(containers, join(out, 'grey'), slideNo)

// Text that the print loses: on the white page, with its colour in greyscale. Text in an SVG
// is left out, as the fills behind it stay.
// - The colour is the browser's: any CSS colour (rgb(), oklch(), color(srgb ...)) is painted
//   over white on a 1x1 canvas, with the opacity of the element and its ancestors, and read
//   back as sRGB.
// - Only text that is painted counts: a point of it must hit its element, which leaves out
//   what an ancestor clips away (a visually hidden label, say).
function faint() {
  const found = { items: [], stable: {} }
  const seen = { opacityProperty: true, visibilityProperty: true }
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  const onWhite = (color, alpha) => {
    ctx.globalAlpha = 1
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, 1, 1)
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 1, 1)
    return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)]
  }
  const lum = ([r, g, b]) => {
    const lin = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  }
  for (const c of document.querySelectorAll('.print-slide-container')) {
    c.scrollIntoView({ block: 'start' })
    const walker = document.createTreeWalker(c, NodeFilter.SHOW_TEXT)
    const done = new Set()
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement
      if (!n.textContent.trim() || !el || done.has(el) || el.closest('svg, style, script, title, desc') || !el.checkVisibility(seen))
        continue
      done.add(el)
      const range = document.createRange()
      range.selectNodeContents(n)
      const painted = [...range.getClientRects()].some(r => r.width >= 1 && r.height >= 1
        && document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).some(h => h === el || el.contains(h)))
      if (!painted)
        continue
      let opacity = 1
      for (let a = el; a && a !== c; a = a.parentElement)
        opacity *= Number(getComputedStyle(a).opacity)
      const ratio = 1.05 / (lum(onWhite(getComputedStyle(el).color, opacity)) + 0.05)
      if (ratio < 3) {
        const t = n.textContent.replace(/\s+/g, ' ').trim()
        found.items.push({ kind: 'faint in print', id: c.id, text: `${t.length > 50 ? `${t.slice(0, 47)}...` : t}: ${ratio.toFixed(1)}:1 on white without backgrounds` })
      }
    }
  }
  return found
}
report(await page.evaluate(faint), true)
await page.emulateMedia({ media: 'screen' })

// Every click.
if (!opts['no-clicks']) {
  containers = await openPrint('clicks')
  const clicks = await shoot(containers, join(out, 'clicks'), id => id)
  console.log(`check-deck: ${clicks.length} click frames`)
  report(await page.evaluate(inspect, { MIN_TEXT, MIN_FIGURE, FIGURE, SMALL_OK }), false)
}

// The contact sheet.
const cells = finals.map(({ id, file }) =>
  `<figure><img src="data:image/png;base64,${readFileSync(file).toString('base64')}"><figcaption>${Number(slideNo(id))}</figcaption></figure>`)
const sheet = await context.newPage()
await sheet.setViewportSize({ width: 4 * 490 + 5 * 16, height: 600 })
await sheet.setContent(`<!doctype html><style>
  body { margin: 0; padding: 16px; background: #e9ecef; font: 14px sans-serif; display: grid; grid-template-columns: repeat(4, 490px); gap: 16px; }
  figure { margin: 0; } img { width: 490px; display: block; box-shadow: 0 0 0 1px #adb5bd; }
  figcaption { color: #495057; padding-top: 4px; }
</style>${cells.join('')}`)
await sheet.screenshot({ path: join(out, 'sheet.png'), fullPage: true, scale: 'css' })

await browser.close()
await server.close()

for (const e of viteErrors)
  note('server', deck, e.trim().split('\n')[0])
// The report has the first line of each message, console.txt all of it.
for (const [text, count] of consoleSeen) {
  const first = text.split('\n')[0]
  note('console', deck, count > 1 ? `${first} (${count} times)` : first)
}
writeFileSync(join(out, 'console.txt'), [...consoleSeen.keys()].join('\n\n') + (consoleSeen.size ? '\n' : ''))

// A talk whose figures were drawn for a desk has a warning for every label. The report
// has one line for each slide: how many texts, the smallest, and the first as an example.
const FIGURE_NOTE = `, under ${MIN_FIGURE} px in a figure of a talk: `
const bySlide = new Map()
const grouped = []
for (const w of warnings) {
  const i = w.kind === 'small text' ? w.text.indexOf(FIGURE_NOTE) : -1
  if (i < 0) {
    grouped.push(w)
    continue
  }
  const slide = w.where.replace(/,.*/, '')
  let g = bySlide.get(slide)
  if (!g) {
    g = { kind: w.kind, where: slide, n: 0, min: Infinity, first: w.text.slice(i + FIGURE_NOTE.length) }
    bySlide.set(slide, g)
    grouped.push(g)
  }
  g.n++
  g.min = Math.min(g.min, parseFloat(w.text))
}
for (const g of bySlide.values())
  g.text = `${g.n} text(s) under ${MIN_FIGURE} px in a figure of a talk, the smallest ${g.min} px, the first: ${g.first}`
const lines = [
  ...problems.map(p => `${p.kind}\t${p.where}\t${p.text}`),
  ...grouped.map(p => `warning: ${p.kind}\t${p.where}\t${p.text}`),
]
writeFileSync(join(out, 'report.txt'), lines.length ? `${lines.join('\n')}\n` : '')
if (warnings.length) {
  const slides = new Set(warnings.map(w => w.where)).size
  console.log(`check-deck: ${warnings.length} warning(s) on ${slides} slide(s), in ${grouped.length} line(s) of report.txt`)
}
console.log(problems.length ? problems.map(p => `${p.kind}\t${p.where}\t${p.text}`).join('\n') : 'check-deck: no problems')
console.log(`check-deck: output in ${out}`)
process.exit(problems.length ? 1 : 0)
