<script setup lang="ts">
/*
 * Where a slide sits in a talk: the names of the parts in the order they
 * are told, with the current one marked. current is the number of the
 * part, counted from 1.
 *
 * Colours, from CSS variables with the defaults in brackets: --brand
 * (#2B497D) the current part, --graphite (#5C636A) the others. Font:
 * --font-sans (inherited) at 0.78rem.
 */
defineProps<{ parts: readonly string[], current: number }>()
</script>

<template>
  <nav class="section-track" aria-label="Part of the talk">
    <span v-for="(p, i) in parts" :key="i" :class="{ here: i === current - 1 }" :aria-current="i === current - 1 ? 'step' : undefined">{{ p }}</span>
  </nav>
</template>

<style>
.section-track {
  display: flex;
  gap: 1.1rem;
  font-family: var(--font-sans, inherit);
  font-size: 0.78rem;
  line-height: 1.45;
  color: var(--graphite, #5C636A);
}
.section-track .here { color: var(--brand, #2B497D); font-weight: 700; }
</style>
