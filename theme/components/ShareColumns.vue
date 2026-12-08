<script setup lang="ts">
const props = defineProps<{
  total: number
  ticks: number[]
  yLabel: string
  xLabel: string
  half: string
  bars: { label: string, n: number }[]
}>()

const W = 884, H = 318, x0 = 70, x1 = 690, y0 = 44, y1 = 262
const slot = (x1 - x0) / props.bars.length, bw = 66
const X = (i: number) => x0 + slot * i + (slot - bw) / 2
const Y = (n: number) => y1 - (n / props.total) * (y1 - y0)
const pct = (n: number) => Math.round((n / props.total) * 100)
const fmt = (n: number) => n.toLocaleString('en-US')
</script>

<template>
  <div class="fig" data-figure>
    <svg :viewBox="`0 0 ${W} ${H}`" :width="W" :height="H">
      <text x="0" y="18" class="fig-muted">{{ yLabel }}</text>
      <g v-for="t in [...ticks, total]" :key="t">
        <line v-if="t" :x1="x0" :x2="x1" :y1="Y(t)" :y2="Y(t)" class="fig-rule" />
        <text :x="x0 - 8" :y="Y(t) + 6" text-anchor="end" class="fig-muted">{{ fmt(t) }}</text>
      </g>
      <line :x1="x0" :x2="x1 + 8" :y1="Y(total / 2)" :y2="Y(total / 2)" class="fig-half" />
      <g v-for="(b, i) in bars" :key="b.label">
        <rect :x="X(i)" :y="Y(b.n)" :width="bw" :height="y1 - Y(b.n)" class="fig-tint" />
        <text :x="X(i) + bw / 2" :y="Y(b.n) - 8" text-anchor="middle" class="fig-bold">{{ pct(b.n) }}%</text>
        <text :x="X(i) + bw / 2" :y="y1 + 22" text-anchor="middle">{{ b.label }}</text>
      </g>
      <line :x1="x0" :x2="x1" :y1="y1" :y2="y1" class="fig-axis" />
      <text :x="x1 + 14" :y="Y(total / 2) + 6" class="fig-bold">{{ half }}</text>
      <text :x="(x0 + x1) / 2" :y="H - 6" text-anchor="middle" class="fig-muted">{{ xLabel }}</text>
    </svg>
  </div>
</template>
