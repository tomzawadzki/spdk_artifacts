<script setup lang="ts">
import { computed } from 'vue'
import { svgCode as fmt } from '@theme/composables/fmt'

type Side = { title: string, boxes: string[][], inner?: string }
const props = defineProps<{ tr: string, host: Side, target: Side, drive: string, link: string[], mem?: string[] }>()

const BH = 52
const sides = computed(() => [
  { ...props.host, px: 0, x: 26, w: 278, ys: [52, 112, 186], accent: props.host.boxes.length - 1 },
  { ...props.target, px: 554, x: 570, w: 298, ys: [52, 116, 180], accent: 0 },
])
const ty = (y: number, n: number, i: number) => n === 1 ? y + BH / 2 + 6 : y + 22 + i * 21
const memX = computed(() => props.host.inner ? 320 : 332)
</script>

<template>
  <Drawing :h="322" class="nm-arch" :class="'tr-' + tr">
    <template v-for="s in sides" :key="s.px">
      <rect :x="s.px" y="0" width="330" height="252" class="bg" />
      <text :x="s.px + 12" y="20" class="h">{{ s.title }}</text>
      <template v-if="s.inner">
        <rect :x="s.px + 12" y="28" width="306" height="144" class="bi" />
        <text :x="s.px + 22" y="46" class="g">{{ s.inner }}</text>
      </template>
      <template v-for="(lines, k) in s.boxes" :key="k">
        <rect :x="s.x" :y="s.ys[k]" :width="s.w" :height="BH" :class="k === s.accent ? 'ba' : 'b'" />
        <text v-for="(t, i) in lines" :key="i" :x="s.x + s.w / 2" :y="ty(s.ys[k], lines.length, i)" class="m" :class="{ B: k === s.accent && i === 0 }" v-html="fmt(t)" />
      </template>
    </template>
    <path d="M719,232 V268" class="line" />
    <path d="M630,276 a89,8 0 0 1 178,0 v30 a89,8 0 0 1 -178,0 z M630,276 a89,8 0 0 0 178,0" class="b" />
    <text x="719" y="304" class="m">{{ drive }}</text>

    <path d="M306,212 H442 V92 H568" class="la" :class="{ 'nm-wide': !mem }" />
    <rect x="364" y="118" width="156" height="68" style="fill: var(--paper)" />
    <text v-for="(t, i) in link" :key="i" x="442" :y="140 + i * 21" class="m a" :class="{ B: i === 0 }">{{ t }}</text>

    <template v-if="mem">
      <path :d="`M${memX},66 H568`" class="la nm-wide" />
      <text v-for="(t, i) in mem" :key="i" x="442" :y="36 + i * 21" class="m a halo" :class="{ B: i === 0 }">{{ t }}</text>
    </template>
  </Drawing>
</template>

<style>
.nm-arch .nm-wide { stroke-width: 4.5; }
</style>
