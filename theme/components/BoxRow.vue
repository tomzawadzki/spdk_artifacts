<script setup lang="ts">
const props = defineProps<{
  groups: { title: string, items: string[], border?: 'heavy' | 'plain' | 'out' }[]
}>()
</script>

<template>
  <div class="fig sb" data-figure>
    <div v-for="g in groups" :key="g.title" class="fig-box" :class="{ 'fig-box-heavy': g.border === 'heavy', 'fig-box-out': g.border === 'out' }">
      <div class="fig-box-t">{{ g.title }}</div>
      <div v-for="i in g.items" :key="i">{{ i }}</div>
    </div>
  </div>
</template>

<style scoped>
.sb { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; column-gap: 22px; }
</style>
