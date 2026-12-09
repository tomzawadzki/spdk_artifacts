// The tests of the scripts: npm test [-- NAME...]
//
// tests/check/<case>/     a deck for `npm run check`
// tests/onefile/<case>/   a deck for `npm run build:onefile`
// tests/site/<case>/      decks/, the decks of a repository for `npm run check:site`
//
// Each case is a deck (slides.md, maybe components/) and a case.json:
//
//   about     what the case is for
//   public    files from tests/assets/ to put in the deck's public/
//   exit      the exit status the script must end with
//   args      more arguments for the script (check)
//   problems  check: the problems report.txt must list, all of them and
//             nothing else (warnings aside); site: the problem lines
//             check:site must print, all of them and nothing else
//   marks     check: [{ color, in, notIn }]: pixels of the colour (#rrggbb) must be in
//             each image of `in` (files under the output), and where the first of
//             them has it, each image of `notIn` must be white (a screen-only mark
//             that print drops)
//   error     onefile: a piece of the message a failed build must print
//   page      onefile: what the built file must show, opened from file://
//             with no network: [{ selector, style | prop, match }], where
//             style is a computed style property, prop a property of the
//             element, and match a regular expression for its value
//
// A site case is a git repository made under _test/site/<name>: this
// repository's theme, scripts and package files, the case's decks, one
// commit. check:site runs there with this repository's node_modules.
//
// A one-file build that must pass is also opened offline and must load
// nothing that fails and throw nothing. Then the new-deck tests run: the
// groups and titles that `npm run new` must take or refuse.
//
// Each case runs on a copy under _test/, which is left for a look after a
// failure. NAME runs only the cases whose kind/name contain it.

import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve(import.meta.dirname, '..')
const only = process.argv.slice(2)
const failed = []
let passed = 0

function result(name, errors) {
  if (errors.length) {
    failed.push(name)
    console.log(`FAIL ${name}`)
    for (const e of errors)
      console.log(`     ${e}`)
  }
  else {
    passed++
    console.log(`ok   ${name}`)
  }
}

function run(args) {
  const r = spawnSync('node', args, { cwd: root, encoding: 'utf8', env: { ...process.env, FORCE_COLOR: '0' } })
  return { status: r.status, out: `${r.stdout}${r.stderr}`.replace(/\x1B\[[0-9;]*m/g, '') }
}

// A copy of the case under _test/<kind>/<name>, at the same depth, so the
// deck's `theme: ../../../theme` holds.
function stage(kind, name) {
  const from = join(root, 'tests', kind, name)
  const deck = join('_test', kind, name)
  rmSync(join(root, deck), { recursive: true, force: true })
  cpSync(from, join(root, deck), { recursive: true })
  const spec = JSON.parse(readFileSync(join(from, 'case.json'), 'utf8'))
  if (spec.public?.length) {
    mkdirSync(join(root, deck, 'public'), { recursive: true })
    for (const f of spec.public)
      cpSync(join(root, 'tests', 'assets', f), join(root, deck, 'public', f))
  }
  return { deck, spec }
}

const cases = kind => readdirSync(join(root, 'tests', kind)).sort()
  .filter(name => !only.length || only.some(o => `${kind}/${name}`.includes(o)))

let browser
const launch = async () => browser ??= await (await import('playwright-chromium')).chromium.launch()

// The pixels of a colour in one PNG, and how many of them are white in others.
async function marks(spec, out) {
  const page = await (await launch()).newPage()
  const url = f => `data:image/png;base64,${readFileSync(join(out, f)).toString('base64')}`
  const errors = await page.evaluate(async ({ color, shown, hidden }) => {
    const pixels = async (src) => {
      const img = new Image()
      img.src = src
      await img.decode()
      const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height })
      const ctx = c.getContext('2d')
      ctx.drawImage(img, 0, 0)
      return ctx.getImageData(0, 0, img.width, img.height).data
    }
    const want = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16))
    const near = (d, i, rgb) => rgb.every((v, k) => Math.abs(d[i + k] - v) <= 8)
    const errors = []
    let where = null
    for (const [file, src] of shown) {
      const d = await pixels(src)
      const at = []
      for (let i = 0; i < d.length; i += 4) {
        if (near(d, i, want))
          at.push(i)
      }
      if (at.length < 100)
        errors.push(`${file}: ${at.length} pixels of ${color}, not the mark`)
      where ??= at
    }
    for (const [file, src] of hidden) {
      const d = await pixels(src)
      const white = where.filter(i => near(d, i, [255, 255, 255])).length
      if (white < where.length * 0.95)
        errors.push(`${file}: the mark is still there (${where.length - white} of ${where.length} pixels not white)`)
    }
    return errors
  }, { color: spec.color, shown: spec.in.map(f => [f, url(f)]), hidden: spec.notIn.map(f => [f, url(f)]) })
  await page.close()
  return errors
}

// npm run check

for (const name of cases('check')) {
  const { deck, spec } = stage('check', name)
  const out = join(root, deck, '_out')
  const r = run(['scripts/check-deck.mjs', deck, '--out', out, ...(spec.args ?? [])])
  const errors = []
  if (r.status !== spec.exit)
    errors.push(`exit ${r.status}, not ${spec.exit}`)
  const report = existsSync(join(out, 'report.txt')) ? readFileSync(join(out, 'report.txt'), 'utf8') : ''
  const got = report.split('\n').filter(l => l && !l.startsWith('warning:'))
  for (const p of spec.problems ?? []) {
    if (!got.includes(p))
      errors.push(`not reported: ${JSON.stringify(p)}`)
  }
  for (const p of got) {
    if (!(spec.problems ?? []).includes(p))
      errors.push(`reported too: ${JSON.stringify(p)}`)
  }
  for (const m of spec.marks ?? [])
    errors.push(...await marks(m, out))
  result(`check/${name}`, errors)
}

// npm run build:onefile

const onefile = cases('onefile')
if (onefile.length)
  await launch()
for (const name of onefile) {
  const { deck, spec } = stage('onefile', name)
  const file = join(root, deck, '_out', 'slides.html')
  const r = run(['scripts/build-onefile.mjs', deck, '--out', file])
  const errors = []
  if (r.status !== spec.exit)
    errors.push(`exit ${r.status}, not ${spec.exit}${r.status ? `: ${r.out.split('\n').find(l => /error|fail/i.test(l)) ?? ''}` : ''}`)
  if (spec.error && !r.out.includes(spec.error))
    errors.push(`no message with ${JSON.stringify(spec.error)}`)
  if (r.status === 0 && spec.exit === 0) {
    const context = await browser.newContext({ viewport: { width: 980, height: 551 }, offline: true })
    const page = await context.newPage()
    page.on('requestfailed', q => errors.push(`failed to load ${q.url().slice(0, 80)}`))
    page.on('pageerror', (e) => {
      // Headless Chromium refuses Slidev's wake lock.
      if (!/Wake Lock/.test(e.message))
        errors.push(`page error: ${e.message}`)
    })
    await page.goto(`${pathToFileURL(file).href}#/1`)
    await page.locator('.slidev-page').first().waitFor()
    await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))))
    await page.waitForTimeout(300)
    for (const want of spec.page ?? []) {
      const value = await page.evaluate(({ selector, style, prop }) => {
        const el = document.querySelector(`.slidev-page ${selector}`)
        if (!el)
          return null
        return style ? getComputedStyle(el)[style] : String(el[prop])
      }, want)
      if (value === null)
        errors.push(`no element ${want.selector}`)
      else if (!new RegExp(want.match).test(value))
        errors.push(`${want.selector} ${want.style ?? want.prop} is ${JSON.stringify(value.length > 120 ? `${value.slice(0, 60)}...${value.slice(-40)}` : value)}, not /${want.match}/`)
    }
    await context.close()
  }
  result(`onefile/${name}`, errors)
}
await browser?.close()

// npm run check:site

for (const name of cases('site')) {
  const repo = join(root, '_test', 'site', name)
  rmSync(repo, { recursive: true, force: true })
  mkdirSync(repo, { recursive: true })
  for (const f of ['theme', 'scripts', 'package.json', 'package-lock.json'])
    cpSync(join(root, f), join(repo, f), { recursive: true })
  cpSync(join(root, 'tests', 'site', name, 'decks'), repo, { recursive: true })
  const spec = JSON.parse(readFileSync(join(root, 'tests', 'site', name, 'case.json'), 'utf8'))
  const git = (...args) => spawnSync('git', ['-C', repo, '-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args], { encoding: 'utf8' })
  git('init', '--quiet')
  git('add', '.')
  git('commit', '--quiet', '--no-gpg-sign', '-m', 'test')
  // After the commit, as in a checkout: node_modules is not in the repository.
  symlinkSync(join(root, 'node_modules'), join(repo, 'node_modules'), 'dir')
  const r = run([join(repo, 'scripts', 'check-site.mjs'), '--deps', root])
  const errors = []
  if (r.status !== spec.exit)
    errors.push(`exit ${r.status}, not ${spec.exit}`)
  const got = r.out.split('\n').filter(l => l.includes('\t'))
  for (const p of spec.problems ?? []) {
    if (!got.includes(p))
      errors.push(`not reported: ${JSON.stringify(p)}`)
  }
  for (const p of got) {
    if (!(spec.problems ?? []).includes(p))
      errors.push(`reported too: ${JSON.stringify(p)}`)
  }
  result(`site/${name}`, errors)
}

// npm run new

if (!only.length || only.some(o => 'new-deck'.includes(o))) {
  const made = []
  // Remove only what this run made: a deck new-deck created, and the event
  // directory, which must not exist before.
  const newDeck = (deck, ...args) => {
    const r = run(['scripts/new-deck.mjs', deck, ...args])
    if (r.status === 0)
      made.push(deck)
    return r
  }
  const read = f => readFileSync(join(root, f), 'utf8')
  const tag = `zz-test-${process.pid}`
  const event = join(root, 'talks', `${tag}-e`)
  if (existsSync(event))
    throw new Error(`${event} exists; remove it and run again`)
  try {
    const cases = [
      ['refuses a group the site does not publish', () => newDeck(`misc/${tag}`).status === 2],
      ['refuses a group in upper case', () => newDeck(`GERRIT/${tag}`).status === 2],
      ['refuses < and > in a title', () => newDeck(`gerrit/${tag}-a`, '--title', 'a <b>').status === 2],
      ['quotes a review title as YAML and escapes it as HTML', () => {
        const title = 'SPDK: NVMe "quoted" $& and $1 #2'
        if (newDeck(`gerrit/${tag}`, '--title', title).status !== 0)
          return false
        const s = read(`gerrit/${tag}/slides.md`)
        return s.includes(`title: ${JSON.stringify(`#NNNN: ${title}`)}\n`)
          && s.includes('<h1>SPDK: NVMe &#34;quoted&#34; $&#38; and $1 #2</h1>')
          && read(`gerrit/${tag}/BRIEF.md`).startsWith(`# Brief: ${title}\n`)
      }],
      ['builds the review deck with that title', () => run(['scripts/check-deck.mjs', `gerrit/${tag}`, '--no-clicks', '--strict',
        '--out', join(root, '_test', 'new-deck')]).status === 0],
      ['puts a title with TITLE in it once', () => {
        if (newDeck(`talks/${tag}`, '--title', 'The TITLE: x').status !== 0)
          return false
        const s = read(`talks/${tag}/slides.md`)
        return s.includes('title: "The TITLE: x"\n') && s.includes('<h1>The TITLE: x</h1>')
      }],
      ['builds the talk, whose figure text passes the minimum of a talk', () => run(['scripts/check-deck.mjs', `talks/${tag}`, '--no-clicks', '--strict',
        '--out', join(root, '_test', 'new-deck-talk')]).status === 0],
      ['refuses a review deck in a subdirectory', () => newDeck(`gerrit/${tag}-g/x`).status === 2],
      ['refuses a talk two directories down', () => newDeck(`talks/${tag}-e/a/b`).status === 2],
      ['refuses node_modules as an event', () => newDeck(`talks/node_modules/${tag}`).status === 2],
      ['points a talk in an event directory at the theme, without a title', () => {
        if (newDeck(`talks/${tag}-e/x`).status !== 0)
          return false
        return read(`talks/${tag}-e/x/slides.md`).startsWith('---\ntheme: ../../../theme\n')
      }],
      ['builds the talk in the event directory', () => run(['scripts/check-deck.mjs', `talks/${tag}-e/x`, '--no-clicks', '--strict',
        '--out', join(root, '_test', 'new-deck-event')]).status === 0],
    ]
    for (const [name, test] of cases)
      result(`new-deck: ${name}`, test() ? [] : ['failed'])
  }
  finally {
    for (const deck of made)
      rmSync(join(root, deck), { recursive: true, force: true })
    if (made.some(d => d.startsWith(`talks/${tag}-e/`)))
      rmSync(event, { recursive: true, force: true })
  }
}

console.log(`${passed} passed, ${failed.length} failed`)
process.exit(failed.length ? 1 : 0)
