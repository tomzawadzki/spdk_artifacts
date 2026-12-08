import { computed } from 'vue'
import { useNav, useSlideContext } from '@slidev/client'

/*
 * Click steps for a component that draws its steps from data and so
 * cannot put v-click on them.
 *
 * shown(at) is true when step `at` has appeared: its click has happened,
 * or it has no click. A step stays shown after its click.
 *
 * current(at) is true when step `at` appeared at the click the slide is
 * on now. It is false for every step in the overview, in the presenter's
 * preview of the next slide, and in a print or an export, where no click
 * is in progress.
 */
export function useStep() {
  const { $clicks, $renderContext } = useSlideContext()
  /*
   * The deck's own navigation knows whether this is a print or an export.
   * The $nav of a printed slide is a copy made for that slide, which does
   * not say so.
   */
  const { isPrintMode } = useNav()
  const live = computed(() => ['slide', 'presenter'].includes($renderContext.value) && !isPrintMode.value)
  return {
    shown: (at?: number) => at === undefined || $clicks.value >= at,
    current: (at?: number) => at !== undefined && live.value && $clicks.value === at,
  }
}
