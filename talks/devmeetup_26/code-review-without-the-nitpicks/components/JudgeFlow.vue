<script setup lang="ts">
import { htmlCode as fmt } from '@theme/composables/fmt'

defineProps<{
  from: { head: string, items: string[] }
  to: { head: string, items: { name: string, note: string, out?: boolean }[] }
}>()
</script>

<template>
  <div class="jf">
    <div>
      <p class="jf-h">{{ from.head }}</p>
      <p v-for="t in from.items" :key="t" class="jf-c" v-html="fmt(t)" />
    </div>
    <FlowArrow />
    <div>
      <p class="jf-h">{{ to.head }}</p>
      <p v-for="o in to.items" :key="o.name" class="fig-box jf-o" :class="o.out ? 'fig-box-out' : 'fig-box-heavy'">
        <b>{{ o.name }}</b><span>{{ o.note }}</span>
      </p>
    </div>
  </div>
</template>

<style>
.jf { display: grid; grid-template-columns: minmax(0, 1fr) 5rem minmax(0, 1fr); align-items: center; margin-top: 1.5rem; }
.jf .fig-arr { margin-top: 2.4rem; }
.slidev-layout .jf p { margin: 0; max-width: none; }
.slidev-layout .jf .jf-h { font-size: 1.25rem; color: var(--muted); margin-bottom: 0.7rem; }
.slidev-layout .jf .jf-c { font-size: 1.5rem; padding: 0.7rem 1rem; margin-top: 0.6rem; background: var(--panel); border-left: 5px solid var(--brand); }
.slidev-layout .jf .jf-o { display: flex; justify-content: space-between; align-items: baseline; font-size: 1.7rem; padding: 1.1rem 1.2rem; margin-top: 0.8rem; }
.slidev-layout .jf .jf-o span { font-size: 1.15rem; color: var(--muted); }
</style>
