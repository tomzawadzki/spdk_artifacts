<script setup lang="ts">
// The Gerrit change at the top of a patch slide: its number as a link, its place in the series,
// the patch set the slide is about (ps, optional: the link then opens that patch set), its
// subject and its diffstat. `fix` marks the patch that fixes the issue, with a word and colour.
// The number is metadata: it reads after the slide's title, not before it.
const props = defineProps<{ change: string, ps?: string | number, pos: number, total: number, subject: string, stat: string, fix?: boolean }>()
const href = `https://review.spdk.io/c/spdk/spdk/+/${props.change}${props.ps ? `/${props.ps}` : ''}`
</script>

<template>
  <div class="ch" :class="{ fix }">
    <a class="num" :href="href" target="_blank">{{ change }}</a>
    <div class="meta">
      <div class="pos">Patch {{ pos }} of {{ total }}<template v-if="ps">, patch set {{ ps }}</template><span v-if="fix" class="badge">fix</span></div>
      <code class="subj">{{ subject }}</code>
      <div class="stat">{{ stat }}</div>
    </div>
  </div>
</template>

<style scoped>
.ch { display: flex; gap: 1rem; align-items: center; margin: -0.6rem 0 1.1rem; padding-bottom: 0.6rem; border-bottom: 1px solid var(--rule); }
.num { font-weight: 700; font-size: 1.25rem; line-height: 1; color: var(--brand); text-decoration: none; border-bottom: none !important; }
.num:hover { text-decoration: underline; }
.meta { line-height: 1.35; font-size: 0.875rem; }
.pos, .stat { color: var(--muted); }
.ch.fix .num { color: var(--accent); }
.badge { margin-left: 0.5rem; padding: 0 0.35rem; border: 1px solid var(--accent); border-radius: 3px; color: var(--accent); font-weight: 700; }
.subj { background: none !important; padding: 0 !important; font-size: 0.95rem !important; font-weight: 700; }
</style>
