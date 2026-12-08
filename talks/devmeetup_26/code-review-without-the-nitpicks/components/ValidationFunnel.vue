<script setup lang="ts">
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'

interface Layer { x: number, label: string[], rows: number[], narrow?: number[] }
interface Size { width: number, height: number, left: number, right: number, top: number, gap: number, bar: number }

const props = defineProps<{
  rows: number
  greenRows: number[]
  addedGreen: number[]
  addedPass: number[]
  layers: Layer[]
  size: Size
}>()

const { $clicks } = useSlideContext()
const last = computed(() => props.layers.length + 1)
const step = computed(() => Math.min($clicks.value, last.value))

const P = computed(() => 2 * props.rows - 1)
const TOP = computed(() => props.size.top)
const FG = computed(() => props.size.gap)
const BAR = computed(() => props.size.bar)
const bottom = computed(() => TOP.value + (P.value - 1) * FG.value)
const yOf = (p: number) => TOP.value + p * FG.value

const covered = computed(() => props.layers.map((l) => {
  const pos = new Set<number>()
  for (const r of l.rows) {
    for (const p of (l.narrow ?? []).includes(r) ? [2 * r] : [2 * r - 1, 2 * r, 2 * r + 1]) {
      if (p >= 0 && p < P.value && !props.addedPass.includes(p) && !props.addedGreen.includes(p)) pos.add(p)
    }
  }
  return pos
}))

const isRight = (p: number) => props.greenRows.includes(p / 2) || props.addedGreen.includes(p)
const stopAt = computed(() => Array.from({ length: P.value }, (_, p) => covered.value.findIndex(pos => pos.has(p)) + 1))

const segments = computed(() => covered.value.map((pos) => {
  const s = [...pos].sort((a, b) => a - b)
  const runs: { y: number, h: number }[] = []
  let start = s[0]
  let prev = s[0]
  for (const p of [...s.slice(1), Infinity]) {
    if (p !== prev + 1) {
      runs.push({ y: yOf(start) - FG.value / 2 + 0.5, h: (prev - start + 1) * FG.value - 1 })
      start = p
    }
    prev = p
  }
  return runs
}))

const doubled = computed(() => step.value >= last.value)

const lines = computed(() => stopAt.value.map((s, p) => {
  const y = yOf(p)
  const extra = p % 2 === 1
  const shown = !extra || doubled.value
  const stopped = s > 0 && step.value >= s
  const xs = s > 0 ? props.layers[s - 1].x - BAR.value / 2 : props.size.right
  return { p, y, right: isRight(p), extra, stopped: stopped && shown, xs, d: `path('M ${props.size.left} ${y} H ${!shown ? props.size.left : stopped ? xs : props.size.right}')` }
}))
</script>

<template>
  <div class="fig fig-inline" data-stable="funnel">
    <svg :viewBox="`0 0 ${size.width} ${size.height}`" :width="size.width" :height="size.height" xmlns="http://www.w3.org/2000/svg">
      <g v-for="(l, i) in layers" :key="'L' + i" class="vf-layer" :style="{ opacity: step >= i + 1 ? 1 : 0 }">
        <line class="fig-rule" :x1="l.x" :x2="l.x" :y1="TOP - 8" :y2="bottom + 8" />
        <rect class="fig-grey" v-for="(r, j) in segments[i]" :key="j" :x="l.x - BAR / 2" :y="r.y" :width="BAR" :height="r.h" rx="1.5" />
        <text v-for="(t, j) in l.label" :key="'t' + j" :x="l.x" :y="bottom + 34 + j * 22" text-anchor="middle">{{ t }}</text>
      </g>
      <path v-for="l in lines" :key="'P' + l.p" :class="[l.right ? 'vf-right' : 'vf-wrong', l.extra ? 'vf-extra' : '']"
        :style="{ d: l.d, strokeWidth: doubled ? (l.right ? '2.5px' : '1.5px') : undefined }" />
      <g v-for="l in lines" :key="'X' + l.p" :style="{ opacity: l.stopped ? 1 : 0 }" :class="['vf-stop', l.right ? 'vf-stop-right' : '']">
        <path :d="`M ${l.xs - 3.5} ${l.y - 3.5} L ${l.xs + 3.5} ${l.y + 3.5} M ${l.xs - 3.5} ${l.y + 3.5} L ${l.xs + 3.5} ${l.y - 3.5}`" />
      </g>
    </svg>
  </div>
</template>

<style>
.vf-layer { transition: opacity 0.4s ease; }
.vf-wrong, .vf-right { fill: none; transition: d 0.5s ease, stroke-width 0.5s ease; }
.vf-extra { transition: d 1.2s ease, stroke-width 0.5s ease; }
.vf-wrong { stroke: var(--wrong); stroke-width: 2; stroke-dasharray: 7 4; }
.vf-right { stroke: var(--accent); stroke-width: 4; }
.vf-stop { transition: opacity 0.3s ease 0.3s; }
.vf-stop path { fill: none; stroke: var(--wrong); stroke-width: 2; }
.vf-stop-right path { stroke: var(--ink); stroke-width: 2.5; }
@media (prefers-reduced-motion: reduce) {
  .vf-layer, .vf-wrong, .vf-right, .vf-extra, .vf-stop { transition: none; }
}
</style>
