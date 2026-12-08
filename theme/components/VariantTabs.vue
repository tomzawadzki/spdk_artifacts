<script setup lang="ts">
/*
 * The names of the variants a slide exists in, with the current one
 * filled, so the audience sees which of them it is looking at. The
 * element carries the current variant in data-variant, for a stylesheet
 * that sets the accent colour from it.
 *
 * variants: [{ id, label }]. current: the id of the current variant.
 * disabled: the ids of the variants that are turned off. Their names
 * keep their boxes, so nothing moves, and are pale with a dashed border.
 * live: whether a click on a name emits `select` with its id. The parent
 * does the navigation.
 *
 * Colours, from CSS variables with the defaults in brackets: --accent
 * (#3F6B2A) the current name, --rule (#DEE2E6) the other boxes,
 * --graphite (#5C636A) their names, --ink (#212529) a name under the
 * pointer, --brand (#2B497D) the keyboard focus. Font: --font-sans
 * (inherited) at 0.85rem.
 */
defineProps<{ variants: readonly { id: string, label: string }[], current: string, disabled: readonly string[], live: boolean }>()
const emit = defineEmits<{ select: [id: string] }>()

/* Slidev ignores its keys while a button has the focus, so a click gives it back. */
function pick(e: MouseEvent, id: string) {
  (e.currentTarget as HTMLElement).blur()
  emit('select', id)
}
</script>

<template>
  <nav class="variant-tabs" :class="{ live }" :data-variant="current" aria-label="Variant of this slide">
    <button v-for="v in variants" :key="v.id" type="button" class="vt"
            :class="{ here: v.id === current, off: disabled.includes(v.id) }" :data-label="v.label"
            :aria-current="v.id === current ? 'true' : undefined" :disabled="disabled.includes(v.id)"
            @click="pick($event, v.id)">{{ v.label }}</button>
  </nav>
</template>

<style>
.variant-tabs {
  --_accent: var(--accent, #3F6B2A);
  display: flex;
  gap: 0.3rem;
  font-family: var(--font-sans, inherit);
  font-size: 0.85rem;
  line-height: 1.5;
}
.variant-tabs:not(.live) { pointer-events: none; }
/* Two classes, so a theme's rules for the slide content do not apply. */
.variant-tabs > .vt {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  margin: 0;
  padding: 0 0.55rem;
  border: 1.5px solid var(--rule, #DEE2E6);
  font: inherit;
  color: var(--graphite, #5C636A);
  background: #fff;
  cursor: pointer;
}
/*
 * Each name takes the width of its bold form, so the boxes do not move
 * when another one is the current variant.
 */
.variant-tabs > .vt::after {
  content: attr(data-label);
  font-weight: 700;
  height: 0;
  visibility: hidden;
  overflow: hidden;
}
.variant-tabs > .vt.here { color: #fff; font-weight: 700; background: var(--_accent); border-color: var(--_accent); cursor: default; }
.variant-tabs > .vt:not(.here):not(.off):hover { color: var(--ink, #212529); border-color: var(--graphite, #5C636A); }
.variant-tabs > .vt:focus-visible { outline: 2px solid var(--brand, #2B497D); outline-offset: 2px; }
.variant-tabs > .vt.off { border-style: dashed; opacity: 0.45; cursor: default; }
/*
 * In print the current tab keeps its bold name and its border, in dark text on white, and a
 * tab that does not apply stays dashed but dims less, so its name can still be read.
 */
@media print {
  .variant-tabs > .vt.here { color: var(--ink, #212529); background: #fff; border: 2px solid var(--ink, #212529); }
  .variant-tabs > .vt.off { opacity: 0.75; }
}
</style>
