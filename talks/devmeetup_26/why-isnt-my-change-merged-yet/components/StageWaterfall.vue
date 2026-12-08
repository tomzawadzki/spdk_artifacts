<script setup lang="ts">
import { useId } from 'vue'
import { configs } from '@slidev/client'

type Stage = { id: string, name: string, med: number, p90: number, medL: string, p90L: string, note?: [string, string] }
const { header, days, rows: stages, total } = configs.stages as {
  header: { name: string, med: string, p90: string }, days: number, rows: Stage[], total: Omit<Stage, 'id'>
}
const props = defineProps<{ focus?: string }>()
const small = !!props.focus
const f = stages.find(r => r.id === props.focus)
const rows = [...stages.map(s => ({ ...s, sum: false })), { ...total, id: 'total', sum: true }]
const hid = useId(), hidDim = useId()

const W = 884
const px0 = small ? 232 : 300, px1 = small ? 524 : 770
const top = small ? 4 : 28, rh = small ? 29 : 44
const H = small ? 216 : top + rows.length * rh + 4
const right = small ? px1 + 24 : W
const X = (h: number) => px0 + (h / 24 / days) * (px1 - px0)
const L = (h: number) => Math.max(X(h) - px0, 3)
const ry = (i: number) => top + i * rh
const dim = (id: string) => small && id !== props.focus
</script>

<template>
  <div class="fig" data-figure :data-stable="small ? 'stage-focus' : undefined">
    <svg :viewBox="`0 0 ${W} ${H}`" :width="W" :height="H">
      <defs>
        <Hatch :id="hid" />
        <Hatch :id="hidDim" dim />
      </defs>

      
      <g v-if="!small">
        <text x="8" y="18" class="fig-muted">{{ header.name }}</text>
        <rect :x="px0" y="6" width="26" height="12" class="fig-solid" />
        <text :x="px0 + 34" y="18" class="fig-muted">{{ header.med }}</text>
        <rect :x="px0 + 120" y="6" width="26" height="12" class="fig-hatch" :style="{ fill: `url(#${hid})` }" />
        <text :x="px0 + 154" y="18" class="fig-muted">{{ header.p90 }}</text>
      </g>

      <g v-for="(s, i) in rows" :key="s.id">
        <rect v-if="s.id === focus" x="1" :y="ry(i) + 1" :width="px1 + 22" :height="rh - 2" class="fig-focus" />
        <line v-else-if="s.sum" x1="0" :x2="right" :y1="ry(i)" :y2="ry(i)" class="fig-sep" />
        <line v-else-if="!small || rows[i - 1]?.id !== focus" x1="0" :x2="right" :y1="ry(i)" :y2="ry(i)" class="fig-rule" />
        <text x="8" :y="ry(i) + rh / 2 + 6" :class="{ 'fig-bold': s.id === focus || (s.sum && !small) }">{{ s.name }}</text>
        <template v-if="small">
          <rect v-if="s.med > 0" :x="px0" :y="ry(i) + 4" :width="L(s.med)" height="9" :class="dim(s.id) ? 'fig-dim-solid' : 'fig-solid'" />
          <rect :x="px0" :y="ry(i) + 15" :width="L(s.p90)" height="10" :class="dim(s.id) ? 'fig-dim-hatch' : 'fig-hatch'"
            :style="{ fill: `url(#${dim(s.id) ? hidDim : hid})` }" />
        </template>
        <template v-else>
          <rect v-if="s.med > 0" :x="px0" :y="ry(i) + 7" :width="L(s.med)" height="12" class="fig-solid" />
          <text :x="px0 + (s.med > 0 ? L(s.med) : 2) + 6" :y="ry(i) + 19">{{ s.medL }}</text>
          <rect :x="px0" :y="ry(i) + 24" :width="L(s.p90)" height="13" class="fig-hatch" :style="{ fill: `url(#${hid})` }" />
          <text :x="px0 + L(s.p90) + 6" :y="ry(i) + 38">{{ s.p90L }}</text>
        </template>
      </g>
      <line v-if="!small" x1="0" :x2="right" :y1="ry(rows.length)" :y2="ry(rows.length)" class="fig-rule" />

      
      <g v-if="small && f">
        <text x="584" y="22" class="fig-muted">{{ header.med }}</text>
        <text x="584" y="68" class="fig-big">{{ f.medL }}</text>
        <text x="584" y="104" class="fig-muted">{{ header.p90 }}</text>
        <text x="584" y="150" class="fig-big">{{ f.p90L }}<tspan> or more</tspan></text>
        <template v-if="f.note">
          <text x="584" y="186">{{ f.note[0] }}</text>
          <text x="584" y="210">{{ f.note[1] }}</text>
        </template>
      </g>
    </svg>
  </div>
</template>
