<script setup lang="ts">
import { useId } from 'vue'

const props = defineProps<{
  title: string
  kinds: { name: string, n: number, mark: 'solid' | 'hatch' | 'tint' | 'dashed' }[]
}>()
const hid = useId()
const total = props.kinds.reduce((a, k) => a + k.n, 0)
const cx = 60, cy = 60, R = 57, r = 29
const pt = (f: number, rad: number) => {
  const a = 2 * Math.PI * f - Math.PI / 2
  return `${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`
}
const arcs = props.kinds.map((k, i) => {
  const f0 = props.kinds.slice(0, i).reduce((a, b) => a + b.n, 0) / total
  const f1 = f0 + k.n / total
  const big = f1 - f0 > 0.5 ? 1 : 0
  return { ...k, d: `M${pt(f0, R)} A${R},${R} 0 ${big} 1 ${pt(f1, R)} L${pt(f1, r)} A${r},${r} 0 ${big} 0 ${pt(f0, r)} Z` }
})
const pct = (n: number) => `${Math.round((n / total) * 100)}%`
const num = (n: number) => n.toLocaleString('en-US')
const fill = (mark: string) => mark === 'hatch' ? { fill: `url(#${hid})` } : undefined
const W = 470, H = 27 + props.kinds.length * 25
</script>

<template>
  <div class="fig fig-inline" data-figure>
    <svg :viewBox="`0 0 ${W} ${H}`" :width="W" :height="H">
      <defs><Hatch :id="hid" :size="7" /></defs>
      <path v-for="a in arcs" :key="a.name" :d="a.d" :class="`fig-${a.mark}`" :style="fill(a.mark)" />
      <text x="150" y="16" class="fig-muted">{{ title }}, of {{ num(total) }}</text>
      <g v-for="(k, i) in kinds" :key="'k' + k.name">
        <rect x="150" :y="i * 25 + 27" width="28" height="18" :class="`fig-${k.mark}`" :style="fill(k.mark)" />
        <text x="190" :y="i * 25 + 42">{{ k.name }}</text>
        <text x="380" :y="i * 25 + 42" text-anchor="end" class="fig-bold">{{ k.n }}</text>
        <text x="452" :y="i * 25 + 42" text-anchor="end" class="fig-muted">{{ pct(k.n) }}</text>
      </g>
    </svg>
  </div>
</template>
