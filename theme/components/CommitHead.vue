<script setup lang="ts">
// The Gerrit change number, subject and position in the series.
defineProps<{ change: string, pos: number, total: number, subject: string, stat: string, fix?: boolean }>()
</script>

<template>
  <div class="ch" :class="{ fix }">
    <a class="num" :href="`https://review.spdk.io/c/spdk/spdk/+/${change}`" target="_blank">{{ change }}</a>
    <div class="meta">
      <div class="pos">Patch {{ pos }} of {{ total }}<span v-if="fix" class="badge">fix</span></div>
      <code class="subj">{{ subject }}</code>
      <div class="stat">{{ stat }}</div>
    </div>
  </div>
</template>

<style scoped>
.ch { display: flex; gap: 1.1rem; align-items: center; margin: -0.6rem 0 1.1rem; padding-bottom: 0.7rem; border-bottom: 1px solid var(--rule); }
.num { font-weight: 700; font-size: 1.9rem; line-height: 1; color: var(--brand); text-decoration: none; border-bottom: none !important; }
.num:hover { text-decoration: underline; }
.meta { line-height: 1.35; font-size: 0.82rem; }
.pos, .stat { color: var(--muted); }
.ch.fix .num { color: var(--accent); }
.badge { margin-left: 0.5rem; padding: 0 0.35rem; border: 1px solid var(--accent); border-radius: 3px; color: var(--accent); font-weight: 700; }
.subj { background: none !important; padding: 0 !important; font-size: 0.95rem !important; font-weight: 700; }
</style>
