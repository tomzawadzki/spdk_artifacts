<script setup lang="ts">
defineProps<{ id: string, dim?: boolean, size?: number }>()
</script>

<template>
  <pattern :id="id" :width="size ?? 6" :height="size ?? 6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect :width="size ?? 6" :height="size ?? 6" class="fig-hatch-bg" :class="{ 'fig-dim': dim }" />
    <line x1="0" y1="0" x2="0" :y2="size ?? 6" class="fig-hatch-line" :class="{ 'fig-dim': dim }" />
  </pattern>
</template>
