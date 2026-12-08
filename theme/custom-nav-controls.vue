<script setup lang="ts">
/* The variant switches in the navigation bar, which the presenter view also shows. */
import { useNav } from '@slidev/client'
import VariantToggle from './components/VariantToggle.vue'
import { variants } from './deck'
import { enabled } from './setup/variants'

const nav = useNav()
</script>

<template>
  <VariantToggle v-if="variants.length" :variants="variants" :off="enabled.off.value" @toggle="v => enabled.toggle(nav, v)" />
</template>
