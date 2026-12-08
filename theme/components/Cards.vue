<script setup lang="ts">
import { htmlText as fmt } from '../composables/fmt'

withDefaults(defineProps<{
  items: { kind?: string, title?: string, text?: string, n?: string | number, rows?: [string, string][] }[]
  cols?: number
}>(), { cols: 3 })
</script>

<template>
  <div class="cards" :style="{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }">
    <div v-for="(c, i) in items" :key="i" class="card">
      <p v-if="c.n !== undefined" class="card-n">{{ c.n }}</p>
      <p v-if="c.kind" class="card-k" v-html="fmt(c.kind)" />
      <p v-if="c.title" class="card-t" v-html="fmt(c.title)" />
      <p v-if="c.text" class="card-x" v-html="fmt(c.text)" />
      <dl v-if="c.rows" class="card-dl">
        <template v-for="[dt, dd] in c.rows" :key="dt">
          <dt v-html="fmt(dt)" />
          <dd v-html="fmt(dd)" />
        </template>
      </dl>
    </div>
  </div>
</template>

<style>
.cards { display: grid; gap: 1.2rem 1.6rem; margin-top: 0.6rem; }
.card { padding: 0.9rem 1.1rem 1rem; background: var(--panel); border-top: 5px solid var(--brand); }
.slidev-layout .card p { margin: 0; max-width: none; }
.slidev-layout .card .card-n { font-size: 3rem; line-height: 1; font-weight: 700; color: var(--brand); margin-bottom: 0.5rem; }
.slidev-layout .card .card-k { font-size: 18px; color: var(--muted); margin-bottom: 0.3rem; }
.slidev-layout .card .card-t { font-size: 1.45rem; line-height: 1.25; font-weight: 700; color: var(--brand); }
.slidev-layout .card .card-x { font-size: 1.1rem; line-height: 1.35; margin-top: 0.5rem; }
.slidev-layout .card .card-dl { margin: 0.2rem 0 0; }
.slidev-layout .card dt { font-size: 1.1rem; font-weight: 700; margin-top: 0.7rem; }
.slidev-layout .card dd { font-size: 1.1rem; line-height: 1.35; margin: 0.1rem 0 0; }
</style>
