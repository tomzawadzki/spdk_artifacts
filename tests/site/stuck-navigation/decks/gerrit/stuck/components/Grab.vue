<script setup lang="ts">
// Takes the right arrow key while its slide is shown, as a widget on a slide might, so the deck
// stops there.
import { onSlideEnter, onSlideLeave } from '@slidev/client'

function grab(e: KeyboardEvent) {
  if (e.key === 'ArrowRight')
    e.stopImmediatePropagation()
}
onSlideEnter(() => window.addEventListener('keydown', grab, true))
onSlideLeave(() => window.removeEventListener('keydown', grab, true))
</script>

<template>
  <p>keeps the right arrow key</p>
</template>
