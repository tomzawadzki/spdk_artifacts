<script setup lang="ts">
import { useSlideContext } from '@slidev/client'
import { htmlCode as fmt } from '@theme/composables/fmt'

defineProps<{
  heads: [string, string]
  rows: { when: string, buffer: string, header?: string, link?: string, heap: string, tag?: boolean, leak: string, at?: number }[]
}>()

const { $clicks } = useSlideContext()
</script>

<template>
  <div class="tt">
    <p class="tt-h tt-h1" v-html="fmt(heads[0])" />
    <p class="tt-h tt-h2" v-html="fmt(heads[1])" />
    <template v-for="r in rows" :key="r.when">
      <div class="tt-row" :class="{ 'tt-off': $clicks < (r.at ?? 0) }">
        <p class="tt-when">{{ r.when }}</p>
        <div class="fig-box fig-box-out tt-box"><p class="tt-obj"><span v-if="r.header" class="tt-hdr">{{ r.header }}</span><span v-html="fmt(r.buffer)" /></p></div>
        <div v-if="r.link" class="tt-link"><span>{{ r.link }}</span><div class="tt-shaft" /><FlowArrow /></div>
        <div v-else />
        <div class="fig-box tt-box"><p :class="r.tag ? 'tt-obj tt-tag' : 'tt-none'" v-html="fmt(r.heap)" /></div>
        <p class="tt-leak" v-html="fmt(r.leak)" />
      </div>
    </template>
  </div>
</template>

<style>
.tt { display: grid; grid-template-columns: 4.3rem minmax(0, 1.35fr) 8.6rem minmax(0, 1fr); align-items: center; row-gap: 0.4rem; margin-top: 0.8rem; }
.tt-row { display: contents; }
.tt-row > * { transition: opacity 0.4s; }
.tt-off > * { opacity: 0; }
.slidev-layout .tt p { margin: 0; max-width: none; font-size: 1.15rem; line-height: 1.3; }
.slidev-layout .tt .tt-h { color: var(--muted); }
.tt-h1 { grid-column: 2; }
.tt-h2 { grid-column: 4; }
.slidev-layout .tt .tt-when { font-weight: 700; color: var(--brand); }
.tt .tt-box { padding: 0.5rem 0.6rem; align-self: stretch; border-width: 3px; }
.slidev-layout .tt .tt-obj { white-space: nowrap; display: flex; align-items: center; gap: 0.7rem; padding: 0.4rem 0.7rem; background: var(--panel); border: 2px solid var(--ink); }
.slidev-layout .tt .tt-obj code { font-size: 1.05rem; }
.slidev-layout .tt .tt-tag { border: 3px solid var(--brand); font-weight: 700; color: var(--brand); }
.slidev-layout .tt .tt-none { padding: 0.4rem 0.7rem; border: 2px solid transparent; color: var(--muted); }
.tt-hdr { padding: 0.05rem 0.5rem; border: 2px solid var(--brand); color: var(--brand); font-weight: 700; }
.tt-link { display: grid; grid-template-columns: 1fr auto; align-items: center; padding-top: 0.3rem; }
.tt-link span { grid-column: 1 / -1; text-align: center; font-size: 1.15rem; color: var(--brand); white-space: nowrap; }
.tt-shaft { border-top: 2.4px solid var(--ink); margin-right: -2px; }
.slidev-layout .tt .tt-leak { grid-column: 2 / -1; margin-bottom: 0.7rem; }
</style>
