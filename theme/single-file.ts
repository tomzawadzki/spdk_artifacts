import { existsSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import type { NodeTransform } from '@vue/compiler-core'
import type { Plugin } from 'vite'

/*
 * Build the deck into one HTML file with the scripts, styles and fonts
 * inside it, for a talk shown offline or a deck attached to a commit.
 * Browsers do not load module scripts from file:// URLs, so a normal
 * multi-file build only works behind a web server. Files from the deck's
 * public/ directory go in as data: URLs where Vite writes their URLs, and
 * the build fails on a local image, video or sound left in a stylesheet or
 * in a URL Vite generated. The font licenses go into a comment at the end
 * of the file.
 */
export function singleFile(licenses: { font: string, text: string }[]): Plugin {
  return {
    name: 'deck-single-file',
    apply: 'build',
    enforce: 'post',
    config() {
      return {
        build: {
          assetsInlineLimit: () => true,
          cssCodeSplit: false,
          modulePreload: false,
        },
        experimental: {
          // Vite asks here for the URL of each file from public/ that the
          // code, a template or a stylesheet refers to, with its ?query and
          // #fragment. Give it a data: URL, with the fragment and without
          // the query, so an SVG view like a.svg#detail still works.
          renderBuiltUrl(filename: string, { type }: { type: string }) {
            return type === 'public' ? publicDataUrl(filename) : undefined
          },
        },
      }
    },
    // Slidev preloads the images each slide lists, by path from the base
    // URL, which a data: URL is not. Every image is inline here, so turn
    // the preloading off in the configs the client reads.
    transform(code, id) {
      if (!id.endsWith('/@slidev/configs'))
        return
      const m = /^export default (\{.*\})\s*$/s.exec(code)
      if (!m)
        throw new Error('deck-single-file: the configs module has a new shape')
      return `export default ${JSON.stringify({ ...JSON.parse(m[1]), preloadImages: false })}`
    },
    configResolved(config) {
      publicDir = config.publicDir
      // Slidev splits shiki, mermaid and others into chunks of their own.
      // Drop that and keep everything in the entry chunk.
      for (const opts of [config.build.rollupOptions, (config.build as any).rolldownOptions]) {
        for (const out of [opts?.output].flat()) {
          if (!out)
            continue
          delete out.manualChunks
          delete out.advancedChunks
          out.codeSplitting = false
        }
      }
    },
    generateBundle(_options, bundle) {
      const html = Object.values(bundle).find(
        f => f.type === 'asset' && f.fileName === 'index.html',
      )
      if (!html || html.type !== 'asset')
        return
      // The page as Vite wrote it, before the scripts go in: only the head
      // and an empty body. Slidev links the images of the first slides for
      // preloading there; here they are inline.
      let page = String(html.source).replace(/<link rel="preload"[^>]*\sas="image"[^>]*>\n?/g, '')
      // Local images, videos and sounds that are not inline: in the
      // stylesheets, and in the URLs Vite generated in the code. The text
      // of the slides, which can show such a path, is not looked at.
      const missing: string[] = [...page.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].flatMap(m => cssRefs(m[1]))
      const used = new Set<string>()
      const file = (ref: string) => {
        const name = ref.replace(/^\.?\//, '')
        const f = bundle[name]
        if (!f)
          throw new Error(`deck-single-file: ${name} is not in the bundle`)
        used.add(name)
        if (f.type === 'chunk') {
          missing.push(...[...f.code.matchAll(GENERATED_REF)].map(m => m[2]))
          // With code splitting off, Vite leaves the preload list of the
          // inlined dynamic imports unfilled. There is nothing to preload.
          return f.code.replace(/__VITE_PRELOAD__/g, 'void 0')
        }
        const text = String(f.source)
        if (name.endsWith('.css'))
          missing.push(...cssRefs(text))
        return text
      }
      const inline = (tag: string, open: string, text: string) => {
        if (text.toLowerCase().includes(`</${tag}`))
          throw new Error(`deck-single-file: the code contains </${tag}`)
        return `${open}\n${text}\n</${tag}>`
      }
      page = page.replace(
        /<script type="module"[^>]*\ssrc="([^"]+)"[^>]*><\/script>/g,
        (_m, src) => inline('script', '<script type="module">', file(src)),
      )
      page = page.replace(
        /<link rel="stylesheet"[^>]*\shref="([^"]+)"[^>]*>/g,
        (_m, href) => inline('style', '<style>', file(href)),
      )
      // In an iframe sandboxed without allow-same-origin, reading
      // localStorage throws and Slidev does not start. Fall back to
      // storage in memory.
      page = page.replace('<head>', `<head>\n<script>${storageFallback}</script>`)
      page = page.replace(/<link rel="modulepreload"[^>]*>\n?/g, '')
      if (!/\bpreloadImages"?:(?:false|!1)\b/.test(page))
        throw new Error('deck-single-file: preloadImages is not off in the configs')
      if (missing.length)
        throw new Error(`deck-single-file: not inlined, not in public/: ${[...new Set(missing)].join(', ')}`)
      const notice = licenses.map(l => `${l.font}:\n\n${l.text.trim()}`).join('\n\n')
      if (/--!?>/.test(notice))
        throw new Error('deck-single-file: a font license would end the comment')
      page = `${page.trimEnd()}\n<!--\nThe fonts in this file are Roboto and Roboto Mono, under these licenses.\n\n${notice}\n-->\n`
      html.source = page
      for (const name of used)
        delete bundle[name]
      const left = Object.keys(bundle).filter(n => n !== 'index.html')
      if (left.some(n => /\.(js|css)$/.test(n)))
        throw new Error(`deck-single-file: not inlined: ${left.join(', ')}`)
    },
  }
}

const MIME: Record<string, string> = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
}

// A local path of an image, video or sound, with an optional ?query or
// #fragment: /a.png, ./a.png?v=1, ../img/a.svg#view. Slidev's own code names
// ./slidev-exported.pdf, so other types are not looked for.
const MEDIA = Object.keys(MIME).filter(e => /^(image|video|audio)\//.test(MIME[e])).map(e => e.replace('.', '\\.')).join('|')
const PATH = String.raw`(?:\.{0,2}/)+[^"'\x60\s:()]+(?:${MEDIA})(?:[?#][^"'\x60\s)]*)?`

/* url(...) in a stylesheet, quoted or not. */
const CSS_REF = new RegExp(String.raw`url\(\s*(["']?)(${PATH})\1\s*\)`, 'gi')
const cssRefs = (css: string) => [...css.matchAll(CSS_REF)].map(m => m[2])

/* A URL Vite generated for a file it did not inline: new URL('../a.png', import.meta.url). */
const GENERATED_REF = new RegExp(String.raw`new URL\((["'\x60])(${PATH})\1,\s*import\.meta\.url\)`, 'gi')

/* The deck's public/ directory, from the resolved Vite config. */
let publicDir = ''

/*
 * The data: URL of a file in public/, from its path there with an optional
 * ?query and #fragment: the fragment stays, so an SVG view such as
 * a.svg#detail still works, and the query goes. Undefined when there is no
 * such file, or it is not a type the build inlines.
 */
function publicDataUrl(ref: string) {
  const [, path, rest] = /^\/?([^?#]*)(.*)$/.exec(ref)!
  const mime = MIME[extname(path).toLowerCase()]
  const file = join(publicDir, path)
  if (!publicDir || !mime || !existsSync(file))
    return undefined
  const hash = rest.includes('#') ? rest.slice(rest.indexOf('#')) : ''
  return `data:${mime};base64,${readFileSync(file).toString('base64')}${hash}`
}

/*
 * A Vue template compiler step for the single-file build. Vue leaves a
 * url() in a style attribute alone, so replace the ones that name a file in
 * public/ where the template is compiled, and fail on one that names a
 * local image, video or sound that is not there. It sees attributes only,
 * never the text of a slide.
 */
/*
 * Every url() in a piece of CSS, with what it names: url(a), url('a'),
 * url("a"), in any case. url(#id) names an element of the page (a clip
 * path, a mask, a marker), and data:, other schemes and //host name no
 * file, so the build leaves those alone.
 */
const ANY_URL = /url\(\s*(["']?)([^"')]*?)\1\s*\)/gi
const isFile = (ref: string) => !/^(?:#|data:|[a-z][\w+.-]*:|\/\/)/i.test(ref.trim())

export const styleUrls: NodeTransform = (node) => {
  if (node.type !== 1)
    return
  // A style: each url() that names a file must name one in public/, which
  // goes in as a data: URL. Any other file fails the build.
  const inline = (css: string) => css.replace(ANY_URL, (m, _q, ref: string) => {
    if (!isFile(ref))
      return m
    const url = /^\/[^/]/.test(ref.trim()) ? publicDataUrl(ref.trim()) : undefined
    if (!url)
      throw new Error(`deck-single-file: not inlined, not in public/: ${ref}`)
    return `url("${url}")`
  })
  for (const prop of node.props) {
    // A static style="..." attribute.
    if (prop.type === 6 && prop.name === 'style' && prop.value && /url\(/i.test(prop.value.content)) {
      prop.value.content = inline(prop.value.content)
    }
    // The same after Vue's own step for styles, which runs first and turns
    // it into :style with the declarations as a JSON object. That object is
    // Vue's: the directive has no rawName, as an authored :style has, and a
    // constant expression at the place of the attribute. Rewrite its
    // parsed values. An authored :style is code, and stays as it is.
    else if (prop.type === 7 && prop.name === 'bind' && prop.rawName === undefined
      && prop.arg?.type === 4 && prop.arg.content === 'style'
      && prop.exp?.type === 4 && prop.exp.constType === 3 && prop.exp.loc === prop.loc
      && /url\(/i.test(prop.exp.content)) {
      const decls = JSON.parse(prop.exp.content) as Record<string, string>
      prop.exp.content = JSON.stringify(Object.fromEntries(
        Object.entries(decls).map(([k, v]) => [k, typeof v === 'string' ? inline(v) : v])))
    }
  }
}

/*
 * Vite looks for url( in lower case only. Lower URL(, UrL( and the like
 * in stylesheets (CSS files and the <style> blocks of slides and
 * components) before it reads them, so their files from public/ go
 * inline too.
 */
export function lowerCssUrls(): Plugin {
  return {
    name: 'deck-single-file-css-url',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      if (/\.(css|postcss|scss|sass|less|styl|stylus)(?:$|\?)|[?&]type=style\b/.test(id)
        && [...code.matchAll(/\burl\(/gi)].some(m => m[0] !== 'url('))
        return code.replace(/\burl\(/gi, 'url(')
    },
  }
}

const storageFallback = `(() => {
  for (const name of ['localStorage', 'sessionStorage']) {
    try {
      window[name].length
    } catch {
      const items = new Map()
      const storage = {
        get length() { return items.size },
        key: (i) => [...items.keys()][i] ?? null,
        getItem: (k) => items.has(String(k)) ? items.get(String(k)) : null,
        setItem: (k, v) => { items.set(String(k), String(v)) },
        removeItem: (k) => { items.delete(String(k)) },
        clear: () => { items.clear() },
      }
      Object.defineProperty(window, name, { value: storage, configurable: true })
    }
  }
})()`
