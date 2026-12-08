<script setup lang="ts">
const props = defineProps<{
  steps: { name: string, what: string, tag?: string }[]
}>()
</script>

<template>
  <div class="fig ms-row" data-figure>
    <template v-for="(s, i) in steps" :key="s.name">
      <FlowArrow v-if="i" />
      <div class="fig-box ms-box" :class="{ 'fig-box-new': s.tag }">
        <div class="fig-box-t">{{ s.name }}</div>
        <div>{{ s.what }}</div>
        <div v-if="s.tag" class="fig-box-tag">{{ s.tag }}</div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.ms-row { display: flex; align-items: stretch; }
.ms-box { flex: 1 1 0; }
.ms-box.fig-box-new { flex: 1.9 1 0; }
</style>
