<script setup lang="ts">
import { computed } from 'vue'

interface Row { score: number, name?: string, label?: string, kind?: 'example' | 'limit' }

const props = defineProps<{
  max: number
  limit: number
  rows: Row[]
}>()

const WIDTH = 884
const ROW = 33
const BAR = 19
const GAP = 10
const X0 = 58
const SPAN = 452

const w = (v: number) => v / props.max * SPAN
const placed = computed(() => {
  let y = 0
  return props.rows.map((r) => {
    if (r.kind === 'example') y += GAP
    const row = { ...r, y, w: w(r.score) }
    y += ROW
    return row
  })
})
const height = computed(() => props.rows.length * ROW + GAP)
const limitX = computed(() => X0 + w(props.limit))
</script>

<template>
  <div class="fig fig-inline sb">
    <svg :viewBox="`0 0 ${WIDTH} ${height}`" :width="WIDTH" :height="height" xmlns="http://www.w3.org/2000/svg">
      <line class="fig-half" :x1="limitX" :x2="limitX" y1="2" :y2="height - 2" />
      <g v-for="(r, i) in placed" :key="i" :class="r.kind ? 'sb-' + r.kind : ''">
        <text class="fig-bold sb-n" :x="X0 - 12" :y="r.y + ROW / 2">{{ r.score }}</text>
        <rect :class="r.kind === 'limit' ? 'fig-dashed' : r.kind === 'example' ? 'fig-solid' : 'fig-grey'" :x="X0" :y="r.y + (ROW - BAR) / 2" :width="r.w" :height="BAR" />
        <text :class="{ 'sb-name': r.name }" :x="X0 + r.w + 14" :y="r.y + ROW / 2">{{ r.name ?? r.label }}</text>
      </g>
    </svg>
  </div>
</template>

<style>
.sb text { dominant-baseline: central; }
.sb .sb-n { text-anchor: end; font-variant-numeric: tabular-nums; }
.sb text.sb-name { font-family: var(--font-mono); }
.sb .sb-example rect { stroke: var(--ink); stroke-width: 3; }
.sb .sb-example .sb-name { font-weight: 700; }
</style>
