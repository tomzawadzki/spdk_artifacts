<script setup lang="ts">
import { configs } from '@slidev/client'

defineProps<{ title?: string, sub?: string }>()
</script>

<template>
  <div class="cover">
    <p class="big">{{ title ?? configs.title }}</p>
    <h1 v-if="sub">{{ sub }}</h1>
    <p class="lede">{{ configs.author }}</p>
  </div>
</template>
