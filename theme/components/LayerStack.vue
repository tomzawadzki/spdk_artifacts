<script setup lang="ts">
/*
 * Two stacks of layers side by side, each in a panel, and what joins
 * them. It draws in a Drawing and uses its classes, so it has the same
 * colours and fonts.
 *
 * left, right: { title, layers, above, below }.
 *   layers: top to bottom, [{ id, text, style, bold }]. style is 'plain'
 *     (the default), 'accent' or 'dashed'.
 *   above: { text, link } is a dashed box over the panel. link is the
 *     text on an accent line from it to the top layer. The room for the
 *     box is there whether a stack has one or not, so two drawings of
 *     which only one has it line up.
 *   below: { text } is a cylinder under the panel, joined to the bottom
 *     layer.
 * link: { from, to, lines } is an accent line from the layer with id
 *   `from` in the left stack to the layer `to` in the right one, with the
 *   lines of text on it. The component warns on the console when either
 *   id is not in its stack.
 * legend: [{ style, text, x }] above the right panel. x is the place of
 *   the entry.
 * label: the accessible name of the drawing.
 * The drawing is 884 px wide, each panel 376 and each layer 36, and it
 * is as high as the deeper stack needs.
 * In a text, `text` between backquotes is code. The types are in
 * types.ts.
 */
import { computed } from 'vue'
import { svgCode as fmt } from '../composables/fmt'
import Drawing from './Drawing.vue'
import type { LayerColumn, LayerKey, LayerLink } from './types'

const props = withDefaults(defineProps<{
  left: LayerColumn, right: LayerColumn, link?: LayerLink, legend?: LayerKey[],
  label?: string,
}>(), { legend: () => [], label: '' })

const W = 884
const PW = 376
const LH = 36
const PY = 58
const INSET = 16
const box = { plain: 'b', accent: 'ba', dashed: 'b dash' }
const pitch = LH + 8
const top = (i: number) => PY + 28 + i * pitch
const stacks = computed(() => [props.left, props.right].map((s, k) => {
  const x = k * (W - PW)
  const n = s.layers.length
  const lw = PW - 2 * INSET
  const bottom = top(n - 1) + LH
  return {
    ...s, x, lx: x + INSET, lw, cx: x + PW / 2, h: 28 + n * pitch + 4, bottom,
    /* The line from the box above to the top layer, 60 px from the right of the layers. */
    ax: x + INSET + lw - 60,
    end: s.below ? bottom + 74 : PY + 28 + n * pitch + 4,
  }
}))
const H = computed(() => Math.max(...stacks.value.map(s => s.end)))
const mid = (s: LayerColumn, id: string, side: string) => {
  const i = s.layers.findIndex(l => l.id === id)
  if (i < 0) {
    console.warn(`LayerStack: no layer "${id}" in the ${side} stack`)
    return null
  }
  return top(i) + LH / 2
}
const join = computed(() => {
  if (!props.link)
    return null
  const [l, r] = stacks.value
  const y1 = mid(props.left, props.link.from, 'left')
  const y2 = mid(props.right, props.link.to, 'right')
  if (y1 === null || y2 === null)
    return null
  const n = props.link.lines.length
  const h = n * 19 + 7
  /* Room for the longest line, estimated at 7.3 px a character, and 8 px on either side. */
  const w = Math.max(...props.link.lines.map(t => t.length * 7.3)) + 16
  const cx = W / 2
  return { d: `M${l.lx + l.lw + 2},${y1} H${cx} V${y2} H${r.lx - 2}`, y: (y1 + y2) / 2, h, n, w, cx }
})
/* A cylinder w wide whose top edge is centred on y. */
const cyl = (x: number, y: number, w: number) =>
  `M${x},${y} a${w / 2},8 0 0 1 ${w},0 v24 a${w / 2},8 0 0 1 ${-w},0 z M${x},${y} a${w / 2},8 0 0 0 ${w},0`
</script>

<template>
  <Drawing :h="H" :label="label">
    <template v-for="(s, k) in stacks" :key="k">
      <rect :x="s.x" :y="PY" :width="PW" :height="s.h" class="bg" />
      <text :x="s.x + 12" :y="PY + 19" class="h">{{ s.title }}</text>
      <template v-if="s.above">
        <rect :x="s.lx" y="0" :width="s.lw" height="40" class="bi dash" />
        <text :x="s.cx" y="25" class="m" v-html="fmt(s.above.text)" />
        <template v-if="s.above.link">
          <path :d="`M${s.ax},42 V${top(0) - 2}`" class="la" />
          <text :x="s.ax - 10" y="54" class="s a" text-anchor="end">{{ s.above.link }}</text>
        </template>
      </template>
      <template v-for="(l, i) in s.layers" :key="i">
        <rect :x="s.lx" :y="top(i)" :width="s.lw" :height="LH" :class="box[l.style ?? 'plain']" />
        <text :x="s.cx" :y="top(i) + LH / 2 + 5" class="m" :class="{ B: l.bold }" v-html="fmt(l.text)" />
      </template>
      <template v-if="s.below">
        <path :d="`M${s.cx},${s.bottom} V${s.bottom + 32}`" class="line" />
        <path :d="cyl(s.lx, s.bottom + 40, s.lw)" class="b" />
        <text :x="s.cx" :y="s.bottom + 64" class="m">{{ s.below.text }}</text>
      </template>
    </template>
    <template v-if="join">
      <path :d="join.d" class="la" />
      <rect :x="join.cx - join.w / 2" :y="join.y - join.h / 2" :width="join.w" :height="join.h" fill="#FFFFFF" />
      <text v-for="(t, j) in link!.lines" :key="j" :x="join.cx" :y="join.y + 5 + (j - (join.n - 1) / 2) * 19" class="m a">{{ t }}</text>
    </template>
    <template v-for="(e, i) in legend" :key="i">
      <rect :x="e.x" y="12" width="18" height="18" :class="box[e.style]" />
      <text :x="e.x + 26" y="26" class="s">{{ e.text }}</text>
    </template>
  </Drawing>
</template>
