<script setup lang="ts">
import { useId } from 'vue'

const props = defineProps<{
  header: { name: string, med: string, p90: string, share: string }
  days: number
  rows: { name: string, next: string, med: number, p90: number, share: number, key?: boolean }[]
}>()
const hid = useId()
const W = 884, top = 28, rh = 44, px0 = 300, px1 = 700
const H = top + props.rows.length * rh + 4
const L = (d: number) => Math.max((d / props.days) * (px1 - px0), 2)
const ry = (i: number) => top + i * rh
const fd = (d: number) => d === 0 ? '0' : `${d.toFixed(1)} d`
</script>

<template>
  <div class="fig" data-figure>
    <svg :viewBox="`0 0 ${W} ${H}`" :width="W" :height="H">
      <defs><Hatch :id="hid" /></defs>
      <text x="8" y="18" class="fig-muted">{{ header.name }}</text>
      <rect :x="px0" y="6" width="26" height="12" class="fig-solid" />
      <text :x="px0 + 34" y="18" class="fig-muted">{{ header.med }}</text>
      <rect :x="px0 + 120" y="6" width="26" height="12" class="fig-hatch" :style="{ fill: `url(#${hid})` }" />
      <text :x="px0 + 154" y="18" class="fig-muted">{{ header.p90 }}</text>
      <text :x="W" y="18" text-anchor="end" class="fig-muted">{{ header.share }}</text>

      <g v-for="(r, i) in rows" :key="r.name">
        <line x1="0" :x2="W" :y1="ry(i)" :y2="ry(i)" class="fig-rule" />
        <text x="8" :y="ry(i) + 19" class="fig-bold">{{ r.name }}</text>
        <text x="8" :y="ry(i) + 39" class="fig-muted">Next: {{ r.next }}</text>
        <rect v-if="r.med > 0" :x="px0" :y="ry(i) + 7" :width="L(r.med)" height="12" class="fig-solid" />
        <text :x="px0 + L(r.med) + 6" :y="ry(i) + 19">{{ fd(r.med) }}</text>
        <rect :x="px0" :y="ry(i) + 24" :width="L(r.p90)" height="13" class="fig-hatch" :style="{ fill: `url(#${hid})` }" />
        <text :x="px0 + L(r.p90) + 6" :y="ry(i) + 38">{{ fd(r.p90) }}</text>
        <text :x="W" :y="ry(i) + 31" text-anchor="end" class="fig-share" :class="{ 'fig-bold': r.key }">{{ r.share.toFixed(1) }}%</text>
      </g>
      <line x1="0" :x2="W" :y1="ry(rows.length)" :y2="ry(rows.length)" class="fig-rule" />
    </svg>
  </div>
</template>
