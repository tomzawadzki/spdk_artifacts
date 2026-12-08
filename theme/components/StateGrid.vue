<script setup lang="ts">
/*
 * A table of named things in sections, where each thing has one state in
 * each variant. Every variant draws the same boxes in the same order, so
 * a box keeps its place from one variant to the next and only its style
 * changes.
 *
 * sections: [{ title, items: [{ name, states, count }] }]. states maps a
 *   variant to a state key. count is the number of things a box stands
 *   for, 1 when left out.
 * variant: the variant to draw.
 * states: [{ key, cls }]. cls is the style of a box in that state:
 *   'filled', 'tint' or 'unset'.
 * current: the title of the section to mark.
 * total: the number of things there should be. The component warns on
 *   the console when the counts add up to something else.
 * empty: the text of a section that has no items.
 * rowGap: the CSS gap between two sections (0.75rem).
 * The types are in types.ts.
 *
 * An item that has no state for the variant, or a state that states does
 * not list, is drawn as unset, and the component warns on the console.
 *
 * The summary slot gets { counts, total }, with counts keyed by state,
 * so a sentence above the table takes its numbers from the same data as
 * the boxes. An element of class state-key in it can show the three box
 * styles. The header slot is the line between the summary and the table.
 * The component renders the summary, the header and the table as three
 * siblings, so the summary can sit right under a slide's title in the
 * layout of the slide. Attributes such as class go to the table.
 *
 * Colours, from CSS variables with the defaults in brackets: --accent
 * (#3F6B2A) and --accent-tint (#E9F0E3) the boxes, --brand (#2B497D) the
 * current section, --graphite (#5C636A) the empty text. Fonts:
 * --font-mono (monospace) for the boxes, at --state-size (14px).
 */
import { computed } from 'vue'
import type { StateDef, StateSection } from './types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{
  sections: StateSection[], variant: string, states: StateDef[],
  current?: string, total?: number, empty?: string, rowGap?: string,
}>(), { empty: '', rowGap: '0.75rem' })

const cls = computed(() => Object.fromEntries(props.states.map(s => [s.key, s.cls])))
const stateOf = (it: { states: Record<string, string> }) => it.states[props.variant]
const counts = computed(() => {
  const c: Record<string, number> = Object.fromEntries(props.states.map(s => [s.key, 0]))
  for (const sec of props.sections) {
    for (const it of sec.items) {
      const st = stateOf(it)
      if (st === undefined || !(st in c)) {
        console.warn(`StateGrid: "${it.name}" has no known state for ${props.variant}`)
        continue
      }
      c[st] += it.count ?? 1
    }
  }
  const sum = Object.values(c).reduce((a, b) => a + b, 0)
  if (props.total !== undefined && sum !== props.total)
    console.warn(`StateGrid: the table has ${sum} entries for ${props.variant}, expected ${props.total}`)
  return c
})
</script>

<template>
  <slot name="summary" :counts="counts" :total="total" />
  <slot name="header" />
  <div class="state-grid" data-figure :style="{ rowGap }" v-bind="$attrs">
    <template v-for="sec in sections" :key="sec.title">
      <div class="sec" :class="{ now: sec.title === current }">{{ sec.title }}</div>
      <div class="items">
        <span v-for="it in sec.items" :key="it.name" :class="cls[stateOf(it)] ?? 'unset'">{{ it.name }}</span>
        <span v-if="!sec.items.length" class="none">{{ empty }}</span>
      </div>
    </template>
  </div>
</template>

<style>
.state-grid, .state-key {
  --_accent: var(--accent, #3F6B2A);
  --_accent-tint: var(--accent-tint, #E9F0E3);
  --_brand: var(--brand, #2B497D);
  --_graphite: var(--graphite, #5C636A);
}
.state-grid { display: grid; grid-template-columns: 7.6rem 1fr; align-items: baseline; }
.state-grid .sec { font-weight: 700; font-size: 0.95rem; }
.state-grid .sec.now { color: var(--_brand); }
.state-grid .items { display: flex; flex-wrap: wrap; gap: 3px; }
.state-grid .items span { font-family: var(--font-mono, ui-monospace, monospace); font-size: var(--state-size, 14px); line-height: 1.36; padding: 0 0.36rem; white-space: nowrap; }
/* The three states have the same border width, so a box has one size whatever its state. */
.state-grid .tint, .state-key .tint { border: 1.5px solid var(--_accent); background: var(--_accent-tint); color: var(--_accent); }
.state-grid .filled, .state-key .filled { border: 1.5px solid var(--_accent); background: var(--_accent); color: #fff; }
.state-grid .unset, .state-key .unset { border: 1.5px dashed #ADB5BD; background: none; color: #7A8188; }
.state-grid .items span.none { color: var(--_graphite); font-family: inherit; font-size: 0.95rem; line-height: inherit; padding-left: 0; border: none; }
.state-key span { padding: 0 0.3rem; }
/*
 * In print the fill may be dropped, which would leave white text on white. A filled box
 * prints as dark bold text on the tint, with a dark border doubled by an inset shadow:
 * readable with backgrounds or without, and still apart from the thin tinted box and the
 * dashed unset one, at the same size.
 */
@media print {
  .state-grid .filled, .state-key .filled { color: var(--ink, #212529); background: var(--_accent-tint); border-color: var(--ink, #212529); box-shadow: inset 0 0 0 1.5px var(--ink, #212529); font-weight: 700; }
}
</style>
