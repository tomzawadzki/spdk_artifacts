<script setup lang="ts">
const props = withDefaults(defineProps<{
  title: string
  total: number
  unknown: number
  orgs: { name: string, n: number }[]
  others: string[]
  top?: number
}>(), { top: 3 })

const counted = [...props.orgs].sort((a, b) => b.n - a.n)
const top = counted.slice(0, props.top)
const mid = counted.slice(props.top)
const topSum = top.reduce((s, o) => s + o.n, 0)
const restSum = props.total - topSum
const pct = (n: number) => Math.round((n * 100) / props.total)

const W = 860
const labY = 46, barY = 78, barH = 42, boxY = 168, boxH = 251
let at = 0
const segs = top.map((o) => {
  const x = (at * W) / props.total
  at += o.n
  return { ...o, x, w: (o.n * W) / props.total }
})
const tailX = (topSum * W) / props.total
const brY = barY + barH + 6
const midAt = mid.map((o, i) => ({ ...o, x: 16 + (i % 4) * 211, y: boxY + 54 + Math.floor(i / 4) * 25 }))
const othersY = boxY + 54 + Math.ceil(mid.length / 4) * 25 + 8
const othersAt = props.others.map((name, i) => ({ name, x: 16 + (i % 7) * 120, y: othersY + 25 + Math.floor(i / 7) * 24 }))
const H = boxY + boxH + 2
</script>

<template>
  <div class="fig" data-figure>
    <svg :width="W" :height="H" :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="`${title}, by the organization of the author's email domain: ${top.map(o => `${o.name} ${o.n}`).join(', ')}, ${pct(topSum)}% of ${total} commits together; ${unknown} commits from no known organization.`">
      <text class="fig-bold" x="0" y="18">{{ title }}</text>
      <g v-for="s in segs" :key="s.name">
        <text class="fig-bold" :x="s.x + 4" :y="labY">{{ s.name }}</text>
        <text :x="s.x + 4" :y="labY + 23">{{ s.n }}, {{ pct(s.n) }}%</text>
        <rect class="fig-solid" :x="s.x + 1" :y="barY" :width="s.w - 2" :height="barH" />
      </g>
      <text class="fig-bold" :x="tailX + 8" :y="labY">Remaining</text>
      <text :x="tailX + 8" :y="labY + 23">{{ restSum }}, {{ 100 - pct(topSum) }}%</text>
      <rect class="oc-tail" :x="tailX + 2" :y="barY + 1" :width="W - tailX - 3" :height="barH - 2" />
      <path class="oc-bracket" :d="`M1,${brY} V${brY + 8} H${tailX - 3} V${brY}`" />
      <text class="fig-title" :x="tailX / 2" :y="brY + 32" text-anchor="middle">{{ pct(topSum) }}%, {{ topSum }} of {{ total }} commits</text>
      <line class="oc-link" :x1="(tailX + W) / 2" :x2="(tailX + W) / 2" :y1="barY + barH" :y2="boxY" />
      <rect class="oc-tail" x="1" :y="boxY" :width="W - 2" :height="boxH" />
      <text class="fig-bold" x="16" :y="boxY + 28">Remaining {{ restSum }} commits</text>
      <text v-for="m in midAt" :key="m.name" :x="m.x" :y="m.y">{{ m.name }}<tspan class="fig-bold" dx="6">{{ m.n }}</tspan></text>
      <text class="fig-muted" x="16" :y="othersY">Others</text>
      <text v-for="s in othersAt" :key="s.name" :x="s.x" :y="s.y">{{ s.name }}</text>
      <text class="fig-muted" x="16" :y="boxY + boxH - 14">No known organization: {{ unknown }} commits</text>
    </svg>
  </div>
</template>

<style scoped>
.fig text { font-size: 18.5px; }
.oc-tail { fill: var(--paper); stroke: var(--muted); stroke-width: 2; stroke-dasharray: 6 4; }
.oc-link { stroke: var(--muted); stroke-width: 2; }
.oc-bracket { fill: none; stroke: var(--brand); stroke-width: 2.5; }
</style>
