<script setup lang="ts">
const fields: { name: string, kind: 'choice' | 'text' | 'check', value?: string, on?: boolean, note?: string }[] = [
  { name: 'job', kind: 'choice', value: 'check-format-container-autotest', note: 'default all' },
  { name: 'gerrit_ref', kind: 'text', value: 'refs/changes/45/12345/2', note: 'empty: master' },
  { name: 'repeat', kind: 'text', value: '1' },
  { name: 'max_parallel', kind: 'text', value: '10' },
  { name: 'fail_fast', kind: 'check', on: false },
  { name: 'force_pkgdep', kind: 'check', on: false },
]
const label = 'The Run workflow form of SPDK per-patch common tests, drawn from the workflow inputs: job set to check-format-container-autotest, gerrit_ref set to a patch set, repeat 1, max_parallel 10, fail_fast and force_pkgdep off.'
</script>

<template>
  <div class="fig rwf" data-figure role="img" :aria-label="label">
    <div class="rwf-grid">
      <div v-for="f in fields" :key="f.name" class="rwf-f" :class="{ wide: f.note }">
        <code class="rwf-name">{{ f.name }}</code>
        <span v-if="f.kind === 'check'" class="rwf-box" :class="{ on: f.on }" aria-hidden="true" />
        <span v-else class="rwf-in" :class="{ choice: f.kind === 'choice' }"><code>{{ f.value }}</code></span>
        <span v-if="f.note" class="rwf-muted rwf-note">{{ f.note }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rwf { border: 2px solid var(--ink); border-radius: 6px; padding: 8px 14px; font-size: 18px; line-height: 1.2; }
.rwf-muted { color: var(--muted); font-weight: 400; }
.rwf-grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 24px; row-gap: 6px; }
.rwf-f.wide { grid-column: 1 / -1; }
.rwf-f { display: flex; align-items: center; column-gap: 10px; white-space: nowrap; }
.rwf-name { font-family: var(--font-mono); font-size: 18px; min-width: 7.2em; }
.rwf-in { border: 1.5px solid var(--ink); border-radius: 4px; padding: 1px 8px; }
.rwf-in code { font-family: var(--font-mono); font-size: 18px; }
.rwf-in.choice::after { content: ""; display: inline-block; margin-left: 10px; vertical-align: 3px; border: 6px solid transparent; border-top: 8px solid var(--ink); border-bottom: 0; }
.rwf-box { width: 16px; height: 16px; border: 1.5px solid var(--ink); border-radius: 3px; display: inline-block; }
.rwf-box.on { background: var(--ink); }
.rwf-note { font-size: 18px; }
</style>
