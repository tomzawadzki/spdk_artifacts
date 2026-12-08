<script setup lang="ts">
import { computed, useId } from 'vue'

const props = defineProps<{
  caption: string
  rows: { n: string, key?: string, key2?: string, text?: string, source?: boolean, target?: boolean, next?: boolean }[]
}>()
const mid = 'lb' + useId().replace(/[^a-zA-Z0-9]/g, '')
const W = 884, top = 28, pitch = 29, bh = 25
const kx = 230, kw = 130, k2x = 380, k2w = 110
const H = top + props.rows.length * pitch
const ry = (i: number) => top + i * pitch
const cy = (i: number) => ry(i) + bh / 2
const tx = (r: { key?: string, key2?: string }) => r.key2 ? k2x + k2w + 20 : r.key ? k2x : kx
const target = computed(() => props.rows.findIndex(r => r.target))
const sources = computed(() => props.rows.map((r, i) => r.source ? i : -1).filter(i => i >= 0))
const lane = (k: number) => 150 + k * 20
const paths = computed(() => sources.value.map((i, k) =>
  `M${kx},${cy(i)} H${lane(k)} V${cy(target.value)} H${kx - 2}`))
const nexts = computed(() => props.rows.map((r, i) => r.next ? i : -1).filter(i => i >= 0)
  .map(i => `M${kx + kw},${cy(i)} H${k2x + k2w / 2} V${ry(i + 1) - 2}`))
</script>

<template>
  <div class="fig lb-fig" data-figure>
    <svg :viewBox="`0 0 ${W} ${H}`" :width="W" :height="H">
      <defs>
        <marker :id="mid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="lb-head" /></marker>
      </defs>
      <text x="0" y="16" class="fig-muted">{{ caption }}</text>

      <path v-for="p in [...paths, ...nexts]" :key="p" :d="p" class="lb-arrow" :style="{ markerEnd: `url(#${mid})` }" />

      <g v-for="(r, i) in rows" :key="r.n">
        <text x="120" :y="ry(i) + 19" text-anchor="end" class="fig-muted">{{ r.n }}</text>
        <template v-if="r.key">
          <rect :x="kx" :y="ry(i)" :width="kw" :height="bh" :class="r.target ? 'fig-focus' : 'fig-open'" />
          <text :x="kx + kw / 2" :y="ry(i) + 19" text-anchor="middle" class="lb-code" :class="{ 'fig-bold': r.target }">{{ r.key }}</text>
        </template>
        <template v-if="r.key2">
          <rect :x="k2x" :y="ry(i)" :width="k2w" :height="bh" class="fig-focus" />
          <text :x="k2x + k2w / 2" :y="ry(i) + 19" text-anchor="middle" class="lb-code fig-bold">{{ r.key2 }}</text>
        </template>
        <text v-if="r.text" :x="tx(r)" :y="ry(i) + 19" class="lb-code fig-muted">{{ r.text }}</text>
      </g>
    </svg>
  </div>
</template>

<style>
.lb-fig .lb-code { font-family: var(--font-mono); }
.lb-fig .lb-arrow { fill: none; stroke: var(--ink); stroke-width: 2.2; }
.lb-fig .lb-head { fill: var(--ink); }
</style>
