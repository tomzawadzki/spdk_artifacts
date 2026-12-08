<script setup lang="ts">
const props = defineProps<{
  cols: { title: string, sub: string, own?: boolean }[]
  rows: { head: string, cells: string[], open?: number[] }[]
}>()
</script>

<template>
  <div class="fig wr" :style="{ gridTemplateColumns: `104px repeat(${cols.length}, 1fr)` }" data-figure>
    <div />
    <div v-for="c in cols" :key="c.title" class="wr-head" :class="{ 'wr-own': c.own }">
      <div class="fig-box-t wr-t">{{ c.title }}</div>
      <div class="fig-muted">{{ c.sub }}</div>
    </div>
    <template v-for="r in rows" :key="r.head">
      <div class="wr-h">{{ r.head }}</div>
      <div v-for="(c, i) in r.cells" :key="i" class="wr-c" :class="{ 'wr-open': r.open?.includes(i + 1), 'wr-own': cols[i].own }">{{ c }}</div>
    </template>
  </div>
</template>

<style scoped>
.wr { display: grid; column-gap: 10px; }
.wr-head { padding: 0.3rem 0.7rem 0.35rem; border-bottom: 2px solid var(--ink); }
.wr-t { margin-bottom: 0; }
.wr-h { padding: 0.45rem 0; font-weight: 700; color: var(--brand); border-bottom: 1px solid var(--rule); }
.wr-c { padding: 0.45rem 0.7rem; border-bottom: 1px solid var(--rule); }
.wr-own { background: var(--brand-tint); border-left: 3px solid var(--brand); border-right: 3px solid var(--brand); }
.wr-open { font-weight: 700; outline: 2px dashed var(--ink); outline-offset: -5px; }
</style>
