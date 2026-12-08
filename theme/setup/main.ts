import { defineAppSetup } from '@slidev/types'
import { variants } from '../deck'
import { enabled } from './variants'

/* Every move skips the slides of the variants that are off. */
export default defineAppSetup(({ router }) => {
  if (variants.length)
    enabled.guard(router)
})
