import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { defineConfig } from 'vite'

const require = createRequire(import.meta.url)

export default defineConfig({
  plugins: [{
    // Vite lists the JavaScript licenses in licenses.md. The fonts come in
    // through CSS, which it does not list, so copy their licenses too.
    name: 'font-licenses',
    apply: 'build',
    generateBundle() {
      for (const font of ['roboto', 'roboto-mono']) {
        this.emitFile({
          type: 'asset',
          fileName: `fonts/${font}-LICENSE.txt`,
          source: readFileSync(require.resolve(`@fontsource/${font}/LICENSE`)),
        })
      }
    },
  }],
  build: { license: { fileName: 'licenses.md' } },
})
