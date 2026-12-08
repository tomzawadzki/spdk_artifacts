<script setup lang="ts">
/*
 * A drawing area with box, line and text classes. Nothing is scaled, so
 * text keeps the size its class gives it.
 *
 * h: the height in px (380). The width is 884, that of a 980 px slide
 * less 48 px on either side.
 * label: the accessible name of the drawing.
 *
 * Boxes: b, bg (a panel), bi (inside a panel), ba (accent), with dash.
 * Lines: line, thin and thick (arrows), la (accent, an arrow at each end).
 * Text: m (centred), h (a panel's title), B (bold), g (grey), a (accent),
 * s (small), halo, and tspan.c for code.
 *
 * Colours, from CSS variables with the defaults in brackets: --ink
 * (#212529) text and thick lines, --graphite (#5C636A) boxes, thin lines
 * and grey text, --rule (#DEE2E6) panel borders, --accent (#3F6B2A),
 * --accent-tint (#E9F0E3) and --accent-ink (#2F5220) the accent boxes,
 * lines and text. Fonts: --font-sans (inherited) and --font-mono
 * (monospace), at --dw-text (15px) and --dw-small (14px).
 * The host places the drawing; the component sets no position.
 */
import { useId } from 'vue'

/* Marker ids are per drawing, see SeqDiagram.vue. */
const uid = 'dw' + useId().replace(/[^a-zA-Z0-9]/g, '')
const markers = { '--dw-a': `url(#${uid}-a)`, '--dw-g': `url(#${uid}-g)`, '--dw-c': `url(#${uid}-c)` }
withDefaults(defineProps<{ h?: number, label?: string }>(), { h: 380, label: '' })
</script>

<template>
  <svg class="dw" :style="markers" :viewBox="`0 0 884 ${h}`" width="884" :height="h" xmlns="http://www.w3.org/2000/svg" role="img" :aria-label="label || undefined">
    <defs>
      <marker :id="uid + '-a'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="hd-ink" /></marker>
      <marker :id="uid + '-g'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="hd-grey" /></marker>
      <marker :id="uid + '-c'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="hd-accent" /></marker>
    </defs>
    <slot />
  </svg>
</template>

<style>
.dw {
  --_ink: var(--ink, #212529);
  --_graphite: var(--graphite, #5C636A);
  --_rule: var(--rule, #DEE2E6);
  --_accent: var(--accent, #3F6B2A);
  --_accent-tint: var(--accent-tint, #E9F0E3);
  --_accent-ink: var(--accent-ink, #2F5220);
  overflow: visible;
  font-family: var(--font-sans, inherit);
}
.dw .hd-ink { fill: var(--_ink); }
.dw .hd-grey { fill: var(--_graphite); }
.dw .hd-accent { fill: var(--_accent); }
.dw text { font-size: var(--dw-text, 15px); fill: var(--_ink); }
.dw .b { fill: #FFFFFF; stroke: var(--_graphite); stroke-width: 1.2; }
.dw .bg { fill: #F4F5F7; stroke: var(--_rule); stroke-width: 1.2; }
.dw .bi { fill: #FFFFFF; stroke: #ADB5BD; stroke-width: 1.2; }
.dw .ba { fill: var(--_accent-tint); stroke: var(--_accent); stroke-width: 1.8; }
.dw .dash { stroke-dasharray: 5 4; }
.dw .thin { fill: none; stroke: var(--_graphite); stroke-width: 1.3; marker-end: var(--dw-g); }
.dw .thick { fill: none; stroke: var(--_ink); stroke-width: 3.2; marker-end: var(--dw-a); }
.dw .line { fill: none; stroke: var(--_graphite); stroke-width: 1.3; }
.dw .la { fill: none; stroke: var(--_accent); stroke-width: 2.2; marker-end: var(--dw-c); marker-start: var(--dw-c); }
.dw .m { text-anchor: middle; }
.dw text.h { font-size: var(--dw-text, 15px); font-weight: 700; fill: var(--_graphite); }
.dw text.B { font-weight: 700; }
.dw text.g { fill: var(--_graphite); }
.dw text.a { fill: var(--_accent-ink); }
.dw text.s { font-size: var(--dw-small, 14px); }
.dw g.hid { opacity: 0; }
.dw [class^="tr-"], .dw [class*=" tr-"] { --_accent: var(--accent); --_accent-tint: var(--accent-tint); --_accent-ink: var(--accent-ink); }
.dw text.halo { paint-order: stroke; stroke: #FFFFFF; stroke-width: 5px; stroke-linejoin: round; }
.dw tspan.c { font-family: var(--font-mono, ui-monospace, monospace); font-size: var(--dw-small, 14px); }
</style>
