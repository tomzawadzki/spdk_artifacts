/*
 * The variants of this deck that are on and off, for the setup files and
 * the components. A deck that declares no variants gets an object that does
 * nothing, and no shared state or BroadcastChannel is set up for it.
 */
import { computed } from 'vue'
import { slides } from '#slidev/slides'
import { useVariants } from '../composables/variants'
import { variants } from '../deck'

type Variants = ReturnType<typeof useVariants>

const none: Variants = {
  isOn: () => true,
  siblingOf: () => undefined,
  off: computed(() => [] as string[]),
  toggle() {},
  select() {},
  guard() {},
}

export const enabled: Variants = variants.length ? useVariants(slides, variants.map(v => v.id)) : none
