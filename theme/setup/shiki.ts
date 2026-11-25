import { defineShikiSetup } from '@slidev/types'

// The default light theme has code colours below 4.5:1 contrast.
export default defineShikiSetup(() => ({
  themes: {
    light: 'github-light-high-contrast',
    dark: 'github-dark-high-contrast',
  },
}))
