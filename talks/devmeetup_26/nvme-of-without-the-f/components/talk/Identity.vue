<script setup lang="ts">
import { computed } from 'vue'
import { svgCode as fmt } from '@theme/composables/fmt'
import { useStep } from '@theme/composables/useStep'

type Row = { tr?: string, from: string, link: string, to: string, check: string[], open?: boolean }
type Mark = { on: 'link' | 'to' | 'check', n: string, at?: number }
const props = defineProps<{ panel: string, rows: Row[], marks: Mark[] }>()

const { shown } = useStep()
const BH = 52
const y = (i: number) => 32 + i * 72
const last = computed(() => y(props.rows.length - 1))
const ty = (i: number, n: number, k: number) => n === 1 ? y(i) + 32 : y(i) + 22 + k * 21
const markX = { link: 274, to: 495, check: 772 }
const markY = computed(() => ({ link: last.value + 28, to: last.value + BH + 2, check: last.value + BH + 10 }))
</script>

<template>
  <Drawing :h="last + 94" class="id-fig">
    <rect x="660" y="0" width="224" :height="last + BH + 8" class="bg" />
    <text x="772" y="21" class="m h">{{ panel }}</text>
    <g v-for="(r, i) in rows" :key="i" :class="r.tr && 'tr-' + r.tr">
      <rect x="0" :y="y(i)" width="150" :height="BH" class="b" />
      <text x="75" :y="y(i) + 32" class="m" v-html="fmt(r.from)" />
      <path :d="`M150,${y(i) + 26} H398`" class="thin" />
      <text x="274" :y="y(i) + 16" class="m halo" v-html="fmt(r.link)" />
      <rect x="400" :y="y(i)" width="190" :height="BH" class="ba" />
      <text x="495" :y="y(i) + 32" class="m B" v-html="fmt(r.to)" />
      <path :d="`M590,${y(i) + 26} H672`" class="thin" />
      <rect x="674" :y="y(i)" width="196" :height="BH" class="b" :class="{ dash: r.open }" />
      <text v-for="(t, k) in r.check" :key="k" x="772" :y="ty(i, r.check.length, k)" class="m" v-html="fmt(t)" />
    </g>
    <g v-for="m in marks" :key="m.n" :class="{ hid: !shown(m.at) }">
      <path :d="`M${markX[m.on]},${markY[m.on]} V${last + 66}`" class="line" />
      <circle :cx="markX[m.on]" :cy="last + 79" r="13" class="id-mk" />
      <text :x="markX[m.on]" :y="last + 85" class="m B id-mkt">{{ m.n }}</text>
    </g>
  </Drawing>
</template>

<style>
.id-fig .id-mk { fill: var(--paper); stroke: var(--brand); stroke-width: 1.8; }
.id-fig text.id-mkt { fill: var(--brand); }
</style>
