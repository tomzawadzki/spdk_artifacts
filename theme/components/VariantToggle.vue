<script setup lang="ts">
/*
 * One switch for each variant, to turn it off and on while presenting.
 * A variant that is off is struck through. The last variant that is on
 * cannot be turned off.
 *
 * variants: [{ id, label }]. off: the ids that are off. A click emits
 * `toggle` with the id, and the tooltip names the key Shift with the
 * place of the variant, counted from 1.
 *
 * Colours, from CSS variables with the defaults in brackets: --graphite
 * (#5C636A) the borders, --brand (#2B497D) the keyboard focus.
 */
import { computed } from 'vue'

const props = defineProps<{ variants: readonly { id: string, label: string }[], off: readonly string[] }>()
const emit = defineEmits<{ toggle: [id: string] }>()

const last = computed(() => props.variants.filter(v => !props.off.includes(v.id)).length <= 1)
/* Slidev ignores its keys while a button has the focus. */
function click(e: MouseEvent, id: string) {
  (e.currentTarget as HTMLElement).blur()
  emit('toggle', id)
}
</script>

<template>
  <div class="variant-toggle" role="group" aria-label="Variants">
    <button v-for="(v, i) in variants" :key="v.id" type="button" :class="{ off: off.includes(v.id) }"
            :aria-pressed="!off.includes(v.id)" :disabled="!off.includes(v.id) && last"
            :title="`Turn ${v.label} ${off.includes(v.id) ? 'on' : 'off'} (Shift+${i + 1})`"
            @click="click($event, v.id)">{{ v.label }}</button>
  </div>
</template>

<style>
.variant-toggle { display: inline-flex; align-items: center; gap: 0.25rem; padding: 0 0.3rem; font-size: 0.75rem; line-height: 1.4; }
.variant-toggle button { padding: 0.05rem 0.4rem 0.15rem; border: 1.5px solid var(--graphite, #5C636A); background: transparent; color: inherit; cursor: pointer; }
.variant-toggle button.off { border-style: dashed; opacity: 0.5; text-decoration: line-through; }
.variant-toggle button:disabled { cursor: not-allowed; }
.variant-toggle button:focus-visible { outline: 2px solid var(--brand, #2B497D); outline-offset: 1px; }
</style>
