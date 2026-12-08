<script setup lang="ts">
const props = defineProps<{
  steps: { title: string, lines: string[] }[]
  caption: string
}>()
</script>

<template>
  <div class="fig cfp" data-figure>
    <ol class="cfp-steps">
      <li v-for="(s, i) in steps" :key="s.title" class="cfp-step">
        <span class="cfp-n">{{ i + 1 }}</span>
        <div>
          <div class="fig-bold cfp-t">{{ s.title }}</div>
          <div v-for="x in s.lines" :key="x">{{ x }}</div>
        </div>
      </li>
    </ol>
    <div class="cfp-shot">
      <slot />
      <div class="fig-muted cfp-cap">{{ caption }}</div>
    </div>
  </div>
</template>

<style scoped>
.cfp { display: grid; grid-template-columns: 452px 402px; column-gap: 30px; align-items: center; }
.cfp-steps { list-style: none; margin: 0; padding: 0; }
.cfp-step { display: flex; gap: 0.6rem; margin: 0; padding: 0.45rem 0; font-size: 18px; line-height: 1.3; border-top: 1px solid var(--rule); }
.cfp-step:first-child { border-top: none; }
.cfp-n { flex: none; width: 1.5rem; font-weight: 700; color: var(--brand); }
.cfp-t { color: var(--brand); }
.cfp-shot :deep(img) { display: block; border: 1px solid var(--muted); }
.cfp-cap { margin-top: 0.3rem; }
</style>
