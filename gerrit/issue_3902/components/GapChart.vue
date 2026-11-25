<script setup lang="ts">
/*
 * The longest nvmf_subsystem_add_ns in the loop of the interrupt-mode
 * nvmf_ns_hotplug_stress, timed from its xtrace line to the next line of
 * the script. One dot per job, from the 15 most recent spdk-ci per-patch
 * runs on 25 November 2026 that ran both jobs, none of them with the
 * series. A filled dot means the target logged "due to keep alive
 * timeout" during the test, a ring around it that the job failed. The
 * square is the run with the series, CI run 45652034167 on patch set 2.
 */
type Run = { s: number, ka: boolean, fail: boolean }
const hpe: Run[] = [
  [7.40, 0, 0], [10.32, 1, 1], [10.36, 0, 0], [10.90, 0, 0], [13.17, 0, 0],
  [15.01, 0, 0], [16.94, 0, 0], [16.94, 1, 1], [17.60, 0, 0], [19.08, 1, 1],
  [23.94, 1, 0], [25.98, 0, 0], [26.01, 0, 0], [27.95, 0, 0], [27.98, 1, 0],
].map(([s, ka, fail]) => ({ s, ka: ka === 1, fail: fail === 1 }))
const nvidia: Run[] = [
  27.98, 28.97, 28.98, 28.98, 28.98, 28.98, 28.98, 28.98,
  28.98, 28.98, 28.98, 28.98, 28.99, 28.99, 28.99,
].map((s) => ({ s, ka: false, fail: false }))
const max = 30
const x = (s: number) => `${(s / max) * 100}%`
const ticks = [0, 5, 10, 15, 20, 25, 30]
// Jobs within 0.35 s of each other share one x position and stack up, seven
// to a column, so every open dot stays visible.
const placed = (runs: Run[]) => {
  const stacks: { s: number, n: number }[] = []
  return runs.map((r) => {
    let st = stacks.find((q) => Math.abs(q.s - r.s) < 0.35)
    if (!st) {
      st = { s: r.s, n: 0 }
      stacks.push(st)
    }
    return { ...r, dy: st.n++, sx: st.s }
  })
}
const summary = 'Longest add_ns per job without the series. hpe-nvmf-rdma: 15 jobs from 7.4 to 28.0 s, 5 of them logged a Keep Alive timeout and 3 of those failed. nvidia-nvmf-rdma: 15 jobs from 28.0 to 29.0 s, none logged a Keep Alive timeout. With the series: 0.30 s on HPE and 0.26 s on NVIDIA.'
const rows = [
  { name: 'hpe-nvmf-rdma', runs: placed(hpe), series: 0.30 },
  { name: 'nvidia-nvmf-rdma', runs: placed(nvidia), series: 0.26 },
].map((row) => ({ ...row, h: 1.2 + Math.min(7, Math.max(...row.runs.map((r) => r.dy + 1))) * 0.68 }))
</script>

<template>
  <div class="gc" role="img" :aria-label="summary">
    <div v-for="row in rows" :key="row.name" class="row" :style="{ height: `${row.h}rem` }">
      <div class="who"><code>{{ row.name }}</code></div>
      <div class="plot">
        <span class="sq" :style="{ left: x(row.series) }" /><span class="sqlbl" :style="{ left: x(row.series) }">{{ row.series.toFixed(2) }} s</span>
        <span
          v-for="(r, i) in row.runs" :key="i" class="dot" :class="{ ka: r.ka, fail: r.fail }"
          :style="{ left: `calc(${x(r.sx)} - ${Math.floor(r.dy / 7) * 0.65}rem)`, bottom: `${0.25 + (r.dy % 7) * 0.68}rem` }"
        />
      </div>
    </div>
    <div class="row axis">
      <div class="who" />
      <div class="plot">
        <span v-for="t in ticks" :key="t" class="tick" :style="{ left: x(t) }">{{ t }} s</span>
      </div>
    </div>
    <div class="key">
      <span><i class="dot" /> job without the series</span>
      <span><i class="dot ka" /> Keep Alive timeout logged</span>
      <span><i class="dot ka fail" /> job failed</span>
      <span><i class="sq" /> series job</span>
      <span class="axl">longest in-loop <code>add_ns</code> per job</span>
    </div>
  </div>
</template>

<style scoped>
/*
 * Marks are drawn with borders only, so a filled dot stays filled when a
 * printer drops background colours.
 */
.gc { margin-top: 0.2rem; margin-bottom: 1.4rem; font-size: 0.8rem; width: 100%; }
.row { display: grid; grid-template-columns: 8.5rem 1fr; align-items: stretch; }
.row:not(.axis) { border-top: 1px solid var(--rule); }
.row:nth-child(2) { border-bottom: 1px solid var(--rule); }
.who { display: flex; align-items: flex-end; padding-bottom: 0.2rem; }
.plot { position: relative; }
.dot { position: absolute; box-sizing: border-box; width: 0.52rem; height: 0.52rem; border-radius: 50%; border: 1.5px solid var(--ink); transform: translateX(-50%); }
.dot.ka { border-width: 0.3rem; background: var(--ink); }
.dot.fail { outline: 1.5px solid var(--ink); outline-offset: 1.5px; }
.sq { position: absolute; box-sizing: border-box; bottom: 0.25rem; width: 0.56rem; height: 0.56rem; border: 0.3rem solid var(--accent); transform: translateX(-50%); }
.axis { height: 1.4rem; }
.sqlbl { position: absolute; bottom: 0.15rem; margin-left: 0.6rem; color: var(--accent); font-weight: 700; }
.axl { margin-left: auto; color: var(--ink); }
.tick { position: absolute; top: 0.2rem; transform: translateX(-50%); color: var(--muted); white-space: nowrap; }
.tick:last-child { transform: translateX(-100%); }
.tick:first-child { transform: none; }
.key { display: flex; gap: 1.8rem; white-space: nowrap; margin-top: 0.3rem; color: var(--muted); }
.key .dot, .key .sq { position: relative; display: inline-block; transform: none; bottom: auto; vertical-align: 0; margin-right: 0.35rem; }
</style>
