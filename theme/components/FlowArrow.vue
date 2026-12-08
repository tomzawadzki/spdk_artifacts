<script setup lang="ts">
defineProps<{ up?: boolean }>()
</script>

<template>
  <svg v-if="up" class="fig-arr fig-arr-up" viewBox="0 0 20 28"><path d="M10,27 V10" /><path d="M3,12 L10,2 L17,12 z" class="fig-arr-head" /></svg>
  <svg v-else class="fig-arr" viewBox="0 0 28 20"><path d="M1,10 H18" /><path d="M16,3 L26,10 L16,17 z" class="fig-arr-head" /></svg>
</template>
