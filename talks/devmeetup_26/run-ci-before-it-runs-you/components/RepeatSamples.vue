<script setup lang="ts">
import { computed } from 'vue'

type Row = { label: string, sub?: string, runs: number, failedAt: number[], href?: string }
const props = withDefaults(defineProps<{ rows?: Row[] }>(), {
  rows: () => [
    { label: '29451/2', sub: 'nvmf-tcp-vm-autotest', runs: 200, failedAt: [27, 71, 121, 141, 169],
      href: 'https://github.com/tomzawadzki/spdk-ci/actions/runs/38165908234' },
  ],
})

const per = 50, pitch = 10.2, r = 4, lh = 13
const mw = per * pitch
const marks = (row: Row) => Array.from({ length: row.runs }, (_, i) => ({
  cx: (i % per) * pitch + pitch / 2,
  cy: Math.floor(i / per) * lh + lh / 2 + 1,
  fail: row.failedAt.includes(i + 1),
}))
const mh = (row: Row) => Math.ceil(row.runs / per) * lh + 2
const say = (row: Row) => `${row.label}${row.sub ? ', ' + row.sub : ''}: ${row.failedAt.length} of ${row.runs} samples failed`
const shown = computed(() => props.rows.map((row) => ({ ...row, marks: marks(row), h: mh(row), say: say(row) })))
</script>

<template>
  <div class="fig rsm" data-figure>
    <div v-for="row in shown" :key="row.label + row.sub" class="rsm-row">
      <div class="rsm-label">
        <a v-if="row.href" :href="row.href" class="rsm-b">{{ row.label }}</a>
        <span v-else class="rsm-b">{{ row.label }}</span>
        <span v-if="row.sub" class="rsm-sub">{{ row.sub }}</span>
      </div>
      <svg class="rsm-marks" :viewBox="`0 0 ${mw} ${row.h}`" :width="mw" :height="row.h" role="img" :aria-label="row.say">
        <circle v-for="(m, i) in row.marks" :key="i" :cx="m.cx" :cy="m.cy" :r="r" :class="m.fail ? 'rsm-fail' : 'rsm-pass'" />
      </svg>
      <div class="rsm-total" :class="{ 'rsm-b': row.failedAt.length > 0 }">{{ row.failedAt.length }} of {{ row.runs }} failed</div>
    </div>
    <div class="rsm-key">
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.2" class="rsm-fail" /></svg> failed
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" class="rsm-gap"><circle cx="6" cy="6" r="4.2" class="rsm-pass" /></svg> passed.
      Sample numbers 1 to {{ rows[0].runs }}, 50 to a line.
    </div>
  </div>
</template>

<style scoped>
.rsm { display: flex; flex-direction: column; row-gap: 14px; }
.rsm-row { display: grid; grid-template-columns: 200px auto 1fr; column-gap: 18px; align-items: center; }
.rsm-label { display: flex; flex-direction: column; align-items: flex-start; line-height: 1.25; white-space: nowrap; }
.rsm-b { font-weight: 700; }
.rsm-sub { color: var(--muted); }
.rsm-marks { display: block; overflow: visible; }
.rsm-total { text-align: right; white-space: nowrap; }
.rsm-fail { fill: var(--brand); stroke: var(--brand); stroke-width: 1.5; }
.rsm-pass { fill: var(--paper); stroke: var(--ink); stroke-width: 1.4; }
.rsm-key { color: var(--muted); }
.rsm-key svg { display: inline-block; vertical-align: -1px; }
.rsm-key .rsm-gap { margin-left: 14px; }
</style>
