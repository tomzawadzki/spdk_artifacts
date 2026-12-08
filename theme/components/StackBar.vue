<script setup lang="ts">
import { useId } from 'vue'

const props = defineProps<{
  groups: { name: string, n: number, detail?: string, mark: 'open' | 'hatch' | 'solid' | 'dashed' }[]
  bracket: { groups: number, label: string }
}>()
const hid = useId()
const total = props.groups.reduce((a, g) => a + g.n, 0)
const W = 884, bx = 2, bw = 880, by = 58, bh = 46
const at = props.groups.map((_, i) => props.groups.slice(0, i).reduce((a, g) => a + g.n, 0))
const X = (n: number) => bx + (n / total) * bw
const pct = (n: number) => `${Math.round((n / total) * 100)}%`
const num = (n: number) => n.toLocaleString('en-US')
const joined = props.groups.slice(0, props.bracket.groups).reduce((a, g) => a + g.n, 0)
const rows = props.groups.map((g, i) => ({ ...g, y: by + bh + 40 + props.groups.slice(0, i).reduce((a, b) => a + (b.detail ? 54 : 32), 0) }))
const last = rows[rows.length - 1]
const H = last.y + (last.detail ? 34 : 10)
const fill = (mark: string) => mark === 'hatch' ? { fill: `url(#${hid})` } : undefined
</script>

<template>
  <div class="fig" data-figure>
    <svg :viewBox="`0 0 ${W} ${H}`" :width="W" :height="H">
      <defs><Hatch :id="hid" :size="7" /></defs>
      <path :d="`M${bx},${by - 30} v-8 H${X(joined)} v8`" class="fig-brace" />
      <text :x="X(joined) + 12" :y="by - 30" class="fig-bold">{{ pct(joined) }} {{ bracket.label }}</text>
      <g v-for="(g, i) in groups" :key="g.name">
        <rect :x="X(at[i])" :y="by" :width="X(g.n) - bx" :height="bh" :class="`fig-${g.mark}`" :style="fill(g.mark)" />
        <text :x="X(at[i] + g.n / 2)" :y="by - 8" text-anchor="middle" class="fig-bold">{{ pct(g.n) }}</text>
      </g>
      <g v-for="g in rows" :key="'k' + g.name">
        <rect x="2" :y="g.y - 17" width="34" height="20" :class="`fig-${g.mark}`" :style="fill(g.mark)" />
        <text x="48" :y="g.y">{{ g.name }}</text>
        <text x="560" :y="g.y" text-anchor="end" class="fig-bold">{{ num(g.n) }}</text>
        <text v-if="g.detail" x="48" :y="g.y + 23" class="fig-muted">{{ g.detail }}</text>
      </g>
      <text x="572" :y="last.y" class="fig-muted">of {{ num(total) }}</text>
    </svg>
  </div>
</template>
