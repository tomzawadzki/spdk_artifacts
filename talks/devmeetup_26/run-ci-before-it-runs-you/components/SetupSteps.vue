<script setup lang="ts">
import { computed } from 'vue'

type Step = 'fork' | 'vm' | 'docker' | 'package' | 'run'
const props = defineProps<{ current?: Step }>()

const steps: { id: Step, title: string, lines: { t: string, code?: boolean }[][], time?: string, say: string }[] = [
  { id: 'fork', title: 'Fork spdk-ci', lines: [[{ t: 'Keep the name' }], [{ t: 'spdk-ci', code: true }]], say: 'fork spdk-ci' },
  { id: 'vm', title: 'Build VM images', lines: [[{ t: 'fedora_43', code: true }], [{ t: 'freebsd_14', code: true }]], time: 'about 40 min', say: 'build the VM images fedora_43 and freebsd_14, about 40 minutes' },
  { id: 'docker', title: 'Build container image', lines: [[{ t: 'from VM image' }], [{ t: 'fedora_43', code: true }]], time: 'about 20 min', say: 'build the container image from the fedora_43 VM image, about 20 minutes' },
  { id: 'package', title: 'Make the package public', lines: [], say: 'make the spdk-ci package public' },
  { id: 'run', title: 'First run', lines: [[{ t: 'SPDK per-patch common tests' }]], say: 'start the first run' },
]

const at = computed(() => props.current ? steps.findIndex((s) => s.id === props.current) : -1)
const state = (i: number) => at.value < 0 ? 'todo' : i < at.value ? 'done' : i === at.value ? 'now' : 'todo'
const label = computed(() => {
  const list = steps.map((s, i) => `${i + 1}, ${s.say}`).join('; ')
  if (at.value < 0) return `Five setup steps: ${list}.`
  const done = at.value === 0 ? '' : ` Steps 1 to ${at.value} are done.`
  return `Five setup steps: ${list}. This slide is about step ${at.value + 1}.${done}`
})
</script>

<template>
  <div class="dw sst" data-figure data-stable="setup-steps" role="img" :aria-label="label">
    <template v-for="(s, i) in steps" :key="s.id">
      <svg v-if="i > 0" class="sst-arr" viewBox="0 0 16 20" aria-hidden="true"><path d="M1.5,10 H8" class="sst-arr-l" /><path d="M6,3 L15,10 L6,17 z" class="sst-arr-h" /></svg>
      <div class="sst-box" :class="'sst-' + state(i)">
        <div class="sst-top">
          <svg v-if="state(i) === 'done'" class="sst-n" viewBox="0 0 28 28" aria-hidden="true">
            <circle cx="14" cy="14" r="12.5" class="sst-done-c" />
            <path d="M7.5,14.5 L12,19 L20.5,9.5" class="sst-tick" />
          </svg>
          <svg v-else class="sst-n" viewBox="0 0 28 28" aria-hidden="true">
            <circle cx="14" cy="14" r="12.5" class="sst-open-c" />
            <text x="14" y="20" text-anchor="middle" class="sst-num">{{ i + 1 }}</text>
          </svg>
          <span v-if="s.time" class="sst-time">{{ s.time }}</span>
        </div>
        <div class="sst-t">{{ s.title }}</div>
        <div v-for="(l, j) in s.lines" :key="j" class="sst-l">
          <template v-for="(p, k) in l" :key="k"><code v-if="p.code">{{ p.t }}</code><template v-else>{{ p.t }}</template></template>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.sst { display: flex; align-items: stretch; width: 884px; height: 150px; font-size: 18px; line-height: 1.25; color: var(--ink); }
.sst-box {
  flex: 1 1 0; min-width: 0; box-sizing: border-box; padding: 8px 9px 8px 10px;
  border: 1.5px solid var(--muted); background: var(--paper);
}
.sst-now { border-color: var(--brand); background: var(--brand-tint); box-shadow: inset 0 0 0 3.5px var(--brand); }
.sst-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 5px; }
.sst-n { width: 28px; height: 28px; flex: none; }
.sst-open-c { fill: var(--paper); stroke: var(--brand); stroke-width: 2; }
.sst-num { font-size: 18px; font-weight: 700; fill: var(--brand); font-family: var(--font-sans); }
.sst-done-c { fill: var(--brand); stroke: var(--brand); stroke-width: 2; }
.sst-tick { fill: none; stroke: var(--paper); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.sst-time { color: var(--muted); white-space: nowrap; }
.sst-t { font-weight: 700; color: var(--brand); }
.sst-l code { font-family: var(--font-mono); font-size: 1em !important; }
.sst-arr { width: 16px; height: 20px; flex: none; align-self: center; margin: 0 3px; }
.sst-arr-l { fill: none; stroke: var(--ink); stroke-width: 2.4; }
.sst-arr-h { fill: var(--ink); }
</style>
