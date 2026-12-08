// Start a deck from a template.
//
//   npm run new -- gerrit/<name> [--title "Title"]
//   npm run new -- talks/<name> [--title "Title"]
//   npm run new -- talks/<event>/<name> [--title "Title"]
//
// Copies templates/review/ (for gerrit/) or templates/talk/ (for talks/) to
// the new directory, or the template --template names, and puts the title
// into slides.md and BRIEF.md. The site build publishes only gerrit/ and
// talks/, and a talk one directory down, in talks/<event>/. Write BRIEF.md
// first, then the slides.

import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const root = resolve(import.meta.dirname, '..')
const { values: opts, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    template: { type: 'string' },
    title: { type: 'string' },
  },
})
const usage = 'usage: npm run new -- gerrit/<name>|talks/[<event>/]<name> [--template review|talk] [--title "Title"]'
const groups = { gerrit: 'review', talks: 'talk' }
if (positionals.length !== 1) {
  console.error(usage)
  process.exit(2)
}
const deck = positionals[0].replace(/\/$/, '')
// A name that starts with . or _ is skipped by the site build.
const m = /^(?:gerrit|talks(?:\/[a-z0-9][\w.-]*)?)\/[a-z0-9][\w.-]*$/.exec(deck)
// The site build skips node_modules.
if (!m || deck.split('/').includes('node_modules')) {
  console.error(`new-deck: ${deck} is not gerrit/<name>, talks/<name> or talks/<event>/<name>`)
  console.error(usage)
  process.exit(2)
}
// Slidev renders the title as Markdown, where < and > start HTML tags.
if (/[<>]/.test(opts.title ?? '')) {
  console.error('new-deck: write the title without < or >; Slidev renders it as Markdown')
  process.exit(2)
}
const template = opts.template ?? groups[deck.split('/')[0]]
if (!Object.values(groups).includes(template)) {
  console.error(`new-deck: no template ${template}`)
  console.error(usage)
  process.exit(2)
}
const dir = join(root, deck)
if (existsSync(dir)) {
  console.error(`new-deck: ${deck} exists`)
  process.exit(1)
}

cpSync(join(root, 'templates', template), dir, { recursive: true })
// The templates point at the theme from two levels down; a talk in an event
// directory is one level deeper.
const slides = join(dir, 'slides.md')
const up = '../'.repeat(deck.split('/').length)
writeFileSync(slides, readFileSync(slides, 'utf8').replace(/^theme: \.\.\/\.\.\/theme$/m, `theme: ${up}theme`))
// A talk in an event directory with a common/style.css takes its styles from there.
if (deck.split('/').length === 3 && existsSync(join(dir, '..', 'common', 'style.css')))
  writeFileSync(join(dir, 'style.css'), '@import "../common/style.css";\n')
if (opts.title !== undefined) {
  const title = opts.title
  const html = title.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
  // The headmatter's title is a YAML string; the rest of slides.md is HTML.
  // Each part is filled in once, so a title with TITLE in it stays as it is.
  const [, head, body] = /^(---\n[\s\S]*?\n---\n)([\s\S]*)$/.exec(readFileSync(slides, 'utf8'))
  writeFileSync(slides, head.replace(/^title: (.*)$/m, (_m, v) => {
    const value = v.startsWith('"') ? JSON.parse(v) : v
    return `title: ${JSON.stringify(value.replaceAll('TITLE', () => title))}`
  }) + body.replaceAll('TITLE', () => html))
  const brief = join(dir, 'BRIEF.md')
  writeFileSync(brief, readFileSync(brief, 'utf8').replaceAll('TITLE', () => title))
}

console.log(`new-deck: ${deck} from templates/${template}`)
console.log(`  1. fill in ${deck}/BRIEF.md`)
console.log(`  2. npx slidev ${deck}/slides.md        preview while writing`)
console.log(`  3. npm run check -- ${deck}           before every review`)
