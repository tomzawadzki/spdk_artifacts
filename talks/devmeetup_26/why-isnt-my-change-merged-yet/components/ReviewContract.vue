<script setup lang="ts">
const props = defineProps<{
  steps: { title: string, lines: string[], key?: boolean, heavy?: boolean }[]
  outside: { lead: string, items: string[] }
}>()
</script>

<template>
  <div class="fig" data-figure>
    <div class="rc-row">
      <template v-for="(s, i) in steps" :key="s.title">
        <FlowArrow v-if="i" />
        <div class="fig-box" :class="{ 'fig-box-key': s.key, 'fig-box-heavy': s.heavy }">
          <div class="fig-box-t">{{ s.title }}</div>
          <div v-for="x in s.lines" :key="x" :class="{ 'rc-big': s.key }">{{ x }}</div>
        </div>
      </template>
      <FlowArrow up class="rc-up" />
    </div>
    <div class="rc-out">
      <div>{{ outside.lead }}</div>
      <div v-for="o in outside.items" :key="o" class="fig-box fig-box-out rc-chip">{{ o }}</div>
    </div>
  </div>
</template>

<style scoped>
.rc-row { display: grid; grid-template-columns: 178px 28px 1fr 28px 262px; align-items: stretch; }
.rc-big { font-size: 24px; font-weight: 700; line-height: 1.35; }
.rc-up { grid-column: 3; margin: 4px 0; }
.rc-out { display: flex; align-items: center; justify-content: center; gap: 12px; }
.rc-chip { padding: 0.25rem 0.8rem 0.3rem; font-weight: 700; }
</style>
