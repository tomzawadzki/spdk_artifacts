<script setup lang="ts">
import { useId } from 'vue'

const mk = 'ciw' + useId().replace(/[^a-zA-Z0-9]/g, '')
const W = 884, top = 76, bh = 112
const cw = 300, gx = 320, gap = 14
const w3 = (W - gx - 2 * gap) / 3
const comm = [
  { name: 'HPE', lines: ['RDMA'] },
  { name: 'NVIDIA', lines: ['RDMA and TCP'] },
  { name: 'Unvertical', lines: ['only for OCF', 'changes on', 'master'] },
].map((c, i) => ({ ...c, x: gx + i * (w3 + gap) }))
const label = 'The Gerrit webhook handler, gerrit-webhook-handler.yml, starts four test workflows. '
  + 'Common tests, spdk-common-tests.yml, 22 jobs: 10 VM jobs and 12 container jobs on GitHub-hosted runners. They run on your fork. '
  + 'HPE (RDMA), NVIDIA (RDMA and TCP) and Unvertical (only for OCF changes on master) run only in spdk/spdk-ci, on self-hosted runners.'
</script>

<template>
  <svg class="dw ciw" :viewBox="`0 0 ${W} 228`" :width="W" height="228" xmlns="http://www.w3.org/2000/svg" role="img" :aria-label="label">
    <defs>
      <marker :id="mk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="ciw-head" /></marker>
    </defs>

    <rect x="1" y="1" :width="W - 2" height="42" class="ciw-bar" />
    <text x="14" y="28"><tspan class="ciw-b">Webhook handler</tspan> <tspan class="ciw-c">gerrit-webhook-handler.yml</tspan> starts, on a Gerrit event in spdk/spdk-ci:</text>

    <line :x1="cw / 2" y1="44" :x2="cw / 2" :y2="top - 3" class="ciw-arrow" :style="{ markerEnd: `url(#${mk})` }" />
    <line v-for="c in comm" :key="'a' + c.name" :x1="c.x + w3 / 2" y1="44" :x2="c.x + w3 / 2" :y2="top - 3" class="ciw-arrow" :style="{ markerEnd: `url(#${mk})` }" />

    <rect x="1.5" :y="top" :width="cw - 3" :height="bh" class="ciw-solid" />
    <text x="16" :y="top + 26" class="ciw-t">Common tests</text>
    <text x="16" :y="top + 51" class="ciw-c">spdk-common-tests.yml</text>
    <text x="16" :y="top + 76">22 jobs: 10 VM, 12 container</text>
    <text x="16" :y="top + 101">GitHub-hosted runners</text>

    <g v-for="c in comm" :key="c.name">
      <rect :x="c.x + 1" :y="top" :width="w3 - 2" :height="bh" class="ciw-dashed" />
      <text :x="c.x + 14" :y="top + 26" class="ciw-t">{{ c.name }}</text>
      <text v-for="(l, j) in c.lines" :key="l" :x="c.x + 14" :y="top + 51 + 25 * j">{{ l }}</text>
    </g>

    <path :d="`M1,${top + bh + 8} v6 H${cw - 1} v-6`" class="ciw-brace" />
    <text x="1" y="224" class="ciw-b">Also runs on your fork</text>
    <path :d="`M${gx + 1},${top + bh + 8} v6 H${W - 1} v-6`" class="ciw-brace" />
    <text :x="gx + 1" y="224"><tspan class="ciw-b">spdk/spdk-ci only</tspan>, self-hosted runners</text>
  </svg>
</template>

<style scoped>
.ciw text { font-size: 18px; font-family: var(--font-sans); fill: var(--ink); }
.ciw .ciw-b { font-weight: 700; }
.ciw .ciw-t { font-weight: 700; fill: var(--brand); }
.ciw .ciw-c { font-family: var(--font-mono); }
.ciw-bar { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }
.ciw-solid { fill: var(--paper); stroke: var(--ink); stroke-width: 3; }
.ciw-dashed { fill: var(--paper); stroke: var(--ink); stroke-width: 2; stroke-dasharray: 8 5; }
.ciw-arrow { stroke: var(--ink); stroke-width: 2; }
.ciw-head { fill: var(--ink); }
.ciw-brace { fill: none; stroke: var(--muted); stroke-width: 1.5; }
</style>
