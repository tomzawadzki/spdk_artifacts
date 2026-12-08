<script setup lang="ts">
const props = defineProps<{
  boxes: { title: string, sub: string, lines: string[] }[]
  people: { title: string, sub: string, text: string }[]
}>()
</script>

<template>
  <div class="fig" data-figure>
    <div class="rp-row">
      <div v-for="b in boxes" :key="b.title" class="fig-box">
        <div class="fig-box-t">{{ b.title }} <span class="fig-box-s">{{ b.sub }}</span></div>
        <div v-for="x in b.lines" :key="x">{{ x }}</div>
      </div>
    </div>
    <div class="rp-row rp-people">
      <div v-for="b in people" :key="b.title" class="fig-box fig-box-key">
        <div class="fig-box-t">{{ b.title }} <span class="fig-box-s">{{ b.sub }}</span></div>
        <div>{{ b.text }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rp-row { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; column-gap: 14px; }
.rp-people { margin-top: 14px; }
</style>
