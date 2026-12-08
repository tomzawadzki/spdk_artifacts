<script setup lang="ts">
const props = defineProps<{
  header: { name: string, n: string }
  rows: { label: string, n: number, note?: string }[]
}>()
const W = 884, px0 = 300, px1 = 500, rh = 31, top = 28
const H = top + props.rows.length * rh + 2
const max = Math.max(...props.rows.map(r => r.n))
const L = (n: number) => Math.max((n / max) * (px1 - px0), 3)
const ry = (i: number) => top + i * rh
</script>

<template>
  <div class="fig" data-figure>
    <svg :viewBox="`0 0 ${W} ${H}`" :width="W" :height="H">
      <text x="8" y="18" class="fig-muted">{{ header.name }}</text>
      <text :x="px0" y="18" class="fig-muted">{{ header.n }}</text>
      <g v-for="(r, i) in rows" :key="r.label">
        <line x1="0" :x2="W" :y1="ry(i)" :y2="ry(i)" class="fig-rule" />
        <text x="8" :y="ry(i) + 22">{{ r.label }}</text>
        <rect :x="px0" :y="ry(i) + 9" :width="L(r.n)" height="14" class="fig-solid" />
        <text :x="px0 + L(r.n) + 8" :y="ry(i) + 22" class="fig-bold">{{ r.n }}</text>
        <text v-if="r.note" :x="px0 + L(r.n) + 52" :y="ry(i) + 22" class="fig-muted">{{ r.note }}</text>
      </g>
      <line x1="0" :x2="W" :y1="ry(rows.length)" :y2="ry(rows.length)" class="fig-rule" />
    </svg>
  </div>
</template>
