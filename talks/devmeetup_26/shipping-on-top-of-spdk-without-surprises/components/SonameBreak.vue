<script setup lang="ts">
import { useId } from 'vue'

const props = defineProps<{
  rows: { label: string, proposed?: boolean, fail?: boolean, boxes: [string, string][] }[]
}>()
const mid = 'sb' + useId().replace(/[^a-zA-Z0-9]/g, '')
const W = 884, lh = 26, bh = 60, gap = 16, ag = 42
const widths = [270, 300, 230]
const bx = (j: number) => widths.slice(0, j).reduce((a, w) => a + w + ag, 0)
const ry = (i: number) => i * (lh + bh + gap)
const H = props.rows.length * (lh + bh + gap) - gap + 2
const isCode = (s: string) => s.startsWith('libspdk_')
const boxClass = (r: { proposed?: boolean, fail?: boolean }, j: number) =>
  j === 2 && r.fail ? 'sb-fail' : r.proposed ? 'fig-dashed' : 'fig-open'
</script>

<template>
  <div class="fig sb-fig" data-figure>
    <svg :viewBox="`0 0 ${W} ${H}`" :width="W" :height="H">
      <defs>
        <marker :id="mid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sb-head" /></marker>
      </defs>
      <g v-for="(r, i) in rows" :key="r.label">
        <text x="0" :y="ry(i) + 18" class="fig-bold">{{ r.label }}</text>
        <g v-for="(b, j) in r.boxes" :key="j">
          <rect :x="bx(j) + 1" :y="ry(i) + lh" :width="widths[j] - 2" :height="bh" :class="boxClass(r, j)" />
          <text :x="bx(j) + 14" :y="ry(i) + lh + 24" :class="j === 2 && r.fail ? 'fig-bold' : 'fig-muted'">{{ b[0] }}</text>
          <text :x="bx(j) + 14" :y="ry(i) + lh + 48" :class="{ 'sb-code': isCode(b[1]), 'fig-bold': j === 2 && r.fail }">{{ b[1] }}</text>
          <line v-if="j < 2" :x1="bx(j) + widths[j] + 2" :y1="ry(i) + lh + bh / 2" :x2="bx(j + 1) - 3" :y2="ry(i) + lh + bh / 2" class="sb-arrow" :style="{ markerEnd: `url(#${mid})` }" />
        </g>
      </g>
    </svg>
  </div>
</template>

<style>
.sb-fig .sb-code { font-family: var(--font-mono); }
.sb-fig .sb-arrow { stroke: var(--ink); stroke-width: 2.2; }
.sb-fig .sb-head { fill: var(--ink); }
.sb-fig .sb-fail { fill: var(--paper); stroke: var(--ink); stroke-width: 4.5; }
</style>
