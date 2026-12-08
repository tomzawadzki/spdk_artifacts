<script setup lang="ts">
const props = defineProps<{
  title: string
  parts: { n: number, label: string, key?: boolean }[]
}>()
const [a, b] = props.parts
const W = 884, bw = 640
const wa = a.n / (a.n + b.n) * bw
</script>

<template>
  <div class="fig" data-figure>
    <svg :viewBox="`0 0 ${W} 96`" :width="W" height="96">
      <text x="0" y="20" class="fig-title">{{ a.n + b.n }} {{ title }}</text>
      <rect x="1" y="32" :width="wa" height="26" class="fig-solid" />
      <rect :x="1 + wa" y="32" :width="bw - wa" height="26" class="fig-open" />
      <text x="0" y="82" :class="{ 'fig-bold': a.key }">{{ a.n }} {{ a.label }}</text>
      <text :x="bw" y="82" text-anchor="end" :class="{ 'fig-bold': b.key }">{{ b.n }} {{ b.label }}</text>
    </svg>
  </div>
</template>
