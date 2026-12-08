<script setup lang="ts">
/*
 * Drawn over every slide, from the deck's data/talk.ts (see deck.ts). A
 * slide with `part: n` in its frontmatter gets the section track at the
 * bottom. A slide with `variant: <id>` also gets the names of the
 * variants at the top right, and the accent colour of its variant, which
 * styles/spdk.css or the deck's style.css sets from the data-variant of
 * the tabs. A variant with a line in `proposed` gets that line at the
 * bottom right.
 *
 * A click on a name goes to the version of the slide for that variant,
 * at the same click. A variant that is off, or that has no version of
 * the slide, has a grey name that does nothing, see setup/variants.ts.
 * In the overview the names do nothing and the slides of a variant that
 * is off are pale. A print shows every variant on.
 */
import { computed } from 'vue'
import { useNav, useSlideContext } from '@slidev/client'
import { parts, proposed, variants } from './deck'
import { enabled } from './setup/variants'

const { $frontmatter, $renderContext, $page } = useSlideContext()
const nav = useNav()
const variant = computed(() => variants.length ? $frontmatter.variant : undefined)
const off = computed(() => nav.isPrintMode.value ? [] : enabled.off.value)
/* The names to grey out: the variants that are off, and those without a version of this slide. */
const grey = computed(() => variants.map(v => v.id)
  .filter(v => off.value.includes(v) || enabled.siblingOf($page.value, v) === undefined))
const live = computed(() => ['slide', 'presenter'].includes($renderContext.value) && !nav.isPrintMode.value)
const pale = computed(() => $renderContext.value === 'overview' && off.value.includes(variant.value))
</script>

<template>
  <SectionTrack v-if="$frontmatter.part && parts.length" :parts="parts" :current="$frontmatter.part" />
  <VariantTabs v-if="variant" :variants="variants" :current="variant" :disabled="grey" :live="live"
               :class="{ 'variant-pale': pale }" @select="v => enabled.select(nav, v)" />
  <p v-if="variant && proposed[variant]" class="proposed">{{ proposed[variant] }}</p>
</template>

<style>
.slidev-page > .section-track { position: absolute; left: 3rem; bottom: 0.7rem; }
.slidev-page > .variant-tabs { position: absolute; right: 3rem; top: 2.25rem; }
.slidev-page > .proposed {
  position: absolute; right: 3rem; bottom: 0.7rem; margin: 0;
  font-family: var(--font-sans); font-size: 0.78rem; line-height: 1.45; font-weight: 700; color: var(--accent);
}
.slidev-page:has(> .variant-tabs.variant-pale) { opacity: 0.35; }
</style>
