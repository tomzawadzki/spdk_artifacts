import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import { lowerCssUrls, singleFile, styleUrls } from './single-file.ts'

const require = createRequire(import.meta.url)
const fontLicenses = ['roboto', 'roboto-mono']
  .map(font => ({ font, text: readFileSync(require.resolve(`@fontsource/${font}/LICENSE`), 'utf8') }))

// The repository root, with a slash at the end.
const repo = fileURLToPath(new URL('..', import.meta.url))

// scripts/build-onefile.mjs sets this to build the deck into one HTML file.
const onefile = process.env.SPDK_DECK_ONEFILE === '1'

function copyFontLicenses(): Plugin {
  return {
    // Vite lists the JavaScript licenses in licenses.md. The fonts come in
    // through CSS, which it does not list, so copy their licenses too.
    name: 'font-licenses',
    apply: 'build',
    generateBundle() {
      for (const { font, text } of fontLicenses)
        this.emitFile({ type: 'asset', fileName: `fonts/${font}-LICENSE.txt`, source: text })
    },
  }
}

export default defineConfig({
  plugins: [copyFontLicenses(), ...(onefile ? [lowerCssUrls(), singleFile(fontLicenses)] : [])],
  build: { license: { fileName: 'licenses.md' } },
  resolve: {
    // A deck's own components import the theme's helpers and types as
    // @theme/composables/fmt, @theme/components/types and so on.
    alias: { '@theme': fileURLToPath(new URL('.', import.meta.url)).replace(/\/$/, '') },
  },
  slidev: onefile
    ? {
        vue: {
          template: {
            // Absolute URLs in templates, such as <img src="/a.png"> in a
            // component, become imports, so files from public/ go inline.
            transformAssetUrls: { includeAbsolute: true },
            compilerOptions: { nodeTransforms: [styleUrls] },
          },
          features: {
            /*
             * The scope id of a component is a hash of its path and its
             * source. Hash the part of a path from node_modules/ on, and
             * from the repository root on, so the same sources build the
             * same file wherever the checkout is. The source of a slide
             * imports its layout by an absolute /@fs/ path, so the same
             * goes for the paths in the source.
             */
            componentIdGenerator: (path: string, source: string, _prod: boolean, hash: (s: string) => string) =>
              hash(path.replace(/^(\.\.\/)*(.*\/)?node_modules\//, 'node_modules/').replaceAll(repo, '')
                + source.replace(/\/@fs\/[^"'\n]*?\/node_modules\//g, 'node_modules/').replaceAll(repo, '')),
          },
        },
      }
    : {},
})
