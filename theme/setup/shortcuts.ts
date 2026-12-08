import { defineShortcutsSetup } from '@slidev/types'
import { useNav } from '@slidev/client'
import { variants } from '../deck'
import { enabled } from './variants'

/* Shift with the place of a variant's name at the top right turns it off and on. */
export default defineShortcutsSetup((_ops, base) => {
  const nav = useNav()
  return [...base, ...variants.map((v, i) => ({ key: `shift+digit${i + 1}`, fn: () => enabled.toggle(nav, v.id) }))]
})
