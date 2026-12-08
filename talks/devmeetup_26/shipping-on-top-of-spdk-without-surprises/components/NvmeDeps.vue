<script setup lang="ts">
import { useId } from 'vue'

const props = defineProps<{
  top: string
  direct: string[]
  side: string
  across?: [number, number]
  group: string
  groupName: string[]
  base: string
  baseNote: string
}>()
const mid = 'nd' + useId().replace(/[^a-zA-Z0-9]/g, '')
const W = 884, BH = 40, BW = 160
const y1 = 76, gy = 152, gh = 58, by = 240
const H = by + BH + 2
const dx = (i: number) => 40 + i * 190
const gw = 545
const sideX = W - BW
const topX = (W - 220) / 2
</script>

<template>
  <div class="fig nd-fig" data-figure>
    <svg :viewBox="`0 0 ${W} ${H}`" :width="W" :height="H">
      <defs>
        <marker :id="mid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="nd-head" /></marker>
      </defs>

      <rect :x="topX" y="1" width="220" :height="BH" class="fig-focus" />
      <text :x="W / 2" y="28" text-anchor="middle" class="nd-code fig-bold">{{ top }}</text>

      <line v-for="(d, i) in direct" :key="'a' + d" :x1="W / 2" y1="41" :x2="dx(i) + BW / 2" :y2="y1 - 2" class="nd-arrow" :style="{ markerEnd: `url(#${mid})` }" />
      <line :x1="W / 2" y1="41" :x2="sideX + BW / 2" :y2="y1 - 2" class="nd-arrow" :style="{ markerEnd: `url(#${mid})` }" />

      <g v-for="(d, i) in direct" :key="d">
        <rect :x="dx(i)" :y="y1" :width="BW" :height="BH" class="fig-open" />
        <text :x="dx(i) + BW / 2" :y="y1 + 27" text-anchor="middle" class="nd-code">{{ d }}</text>
        <line :x1="dx(i) + BW / 2" :y1="y1 + BH" :x2="dx(i) + BW / 2" :y2="gy - 2" class="nd-arrow" :style="{ markerEnd: `url(#${mid})` }" />
      </g>
      <rect :x="sideX" :y="y1" :width="BW" :height="BH" class="fig-open" />
      <text :x="sideX + BW / 2" :y="y1 + 27" text-anchor="middle" class="nd-code">{{ side }}</text>

      <line v-if="across" :x1="dx(across[0]) + BW" :y1="y1 + BH / 2" :x2="dx(across[1]) - 2" :y2="y1 + BH / 2" class="nd-arrow" :style="{ markerEnd: `url(#${mid})` }" />

      <rect x="20" :y="gy" :width="gw" :height="gh" class="nd-group" />
      <text :x="20 + gw / 2" :y="gy + 36" text-anchor="middle" class="nd-code fig-bold">{{ group }}</text>
      <text v-for="(t, i) in groupName" :key="t" :x="gw + 50" :y="gy + 22 + i * 26" :class="i === 0 ? 'nd-code fig-bold' : 'fig-bold'">{{ t }}</text>

      <rect x="1" :y="by" :width="W - 2" :height="BH" class="fig-dashed" />
      <text x="20" :y="by + 27" class="nd-code fig-bold">{{ base }}</text>
      <text x="200" :y="by + 27" class="fig-muted">{{ baseNote }}</text>
    </svg>
  </div>
</template>

<style>
.nd-fig .nd-code { font-family: var(--font-mono); }
.nd-fig .nd-arrow { stroke: var(--ink); stroke-width: 2; }
.nd-fig .nd-head { fill: var(--ink); }
.nd-fig .nd-group { fill: var(--brand-tint); stroke: var(--brand); stroke-width: 3; }
</style>
