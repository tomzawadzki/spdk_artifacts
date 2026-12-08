<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ names: string[], caption: string }>()

const total = computed(() => props.names.length)
const sorted = computed(() => [...props.names].sort((a, b) => a.localeCompare(b, 'en')))

const em: Record<string, number> = {
  a: 0.54, b: 0.56, c: 0.52, d: 0.56, e: 0.53, f: 0.35, g: 0.56, h: 0.55, i: 0.24,
  j: 0.24, k: 0.51, l: 0.24, m: 0.88, n: 0.55, o: 0.57, p: 0.56, q: 0.57, r: 0.34,
  s: 0.52, t: 0.33, u: 0.55, v: 0.48, w: 0.75, x: 0.5, y: 0.47, z: 0.5,
  A: 0.65, B: 0.62, C: 0.65, D: 0.66, E: 0.57, F: 0.55, G: 0.68, H: 0.71, I: 0.27,
  J: 0.55, K: 0.63, L: 0.54, M: 0.87, N: 0.71, O: 0.69, P: 0.63, Q: 0.69, R: 0.62,
  S: 0.59, T: 0.6, U: 0.65, V: 0.64, W: 0.89, X: 0.63, Y: 0.6, Z: 0.6, ' ': 0.25,
}
const textWidth = (s: string, px: number) =>
  [...s].reduce((w, ch) => w + (em[ch] ?? 0.6), 0) * px

function partition(n: number, K: number, fill: (k: number, i: number, j: number) => number) {
  const best = Array.from({ length: K + 1 }, () => Array<number>(n + 1).fill(Infinity))
  const from = Array.from({ length: K + 1 }, () => Array<number>(n + 1).fill(0))
  best[0][0] = 0
  for (let k = 1; k <= K; k++) {
    for (let i = k; i <= n - (K - k); i++) {
      for (let j = k - 1; j < i; j++) {
        const v = Math.max(best[k - 1][j], fill(k - 1, j, i))
        if (v < best[k][i]) { best[k][i] = v; from[k][i] = j }
      }
    }
  }
  const starts: number[] = []
  for (let k = K, i = n; k > 0; k--) {
    starts.unshift(from[k][i])
    i = from[k][i]
  }
  return { starts, worst: best[K][n] }
}

const W = 884
const H = 420
const cx = W / 2
const cy = H / 2

type Seg = { x: number, y: number, w: number, names: string[] }
type Shape = {
  A: number
  H: number
  hole: { a: number, b: number }
  gap: number
  extra: (px: number) => number
  rowH: (px: number) => number
  p: number
  fill: number
}

function cloud(names: string[], s: Shape) {
  const n = names.length
  const layout = (px: number, rowH: number) => {
    const rows = Math.floor(s.H / rowH)
    const B = (rows * rowH) / 2
    const all: Seg[] = []
    for (let r = 0; r < rows; r++) {
      const yc = (r + 0.5) * rowH - B
      const ax = s.A * Math.max(0, 1 - Math.abs(yc / B) ** s.p) ** (1 / s.p)
      const hx = Math.abs(yc) < s.hole.b ? s.hole.a * Math.sqrt(1 - (yc / s.hole.b) ** 2) : 0
      const y = cy - B + r * rowH
      if (hx > 0) {
        all.push({ x: cx - ax, y, w: ax - hx, names: [] })
        all.push({ x: cx + hx, y, w: ax - hx, names: [] })
      }
      else {
        all.push({ x: cx - ax, y, w: 2 * ax, names: [] })
      }
    }
    const segs = all.filter(g => g.w > 6 * px)
    if (segs.length > n) return null
    const pre = [0]
    names.forEach((name, i) => pre.push(pre[i] + textWidth(name, px) + s.extra(px)))
    const { starts, worst } = partition(n, segs.length, (k, i, j) =>
      (pre[j] - pre[i] + s.gap * (j - i - 1)) / segs[k].w)
    if (worst > s.fill) return null
    starts.forEach((st, k) => { segs[k].names = names.slice(st, starts[k + 1] ?? n) })
    return { segs, B }
  }
  for (let px = 26; px >= 18; px -= 0.5) {
    const rowH = s.rowH(px)
    const got = layout(px, rowH)
    if (got) return { px, rowH, ...got }
  }
  throw new Error('FirstCommits: the names do not fit the oval at 18 px')
}

const chipShape: Shape = {
  A: W / 2 - 4,
  H,
  hole: { a: 130, b: 110 },
  gap: 8,
  extra: px => 0.8 * px + 3,
  rowH: px => Math.round(px * 1.2 + 8),
  p: 4,
  fill: 0.92,
}
const chips = computed(() => cloud(sorted.value, chipShape))

const rowStyle = (s: Seg) => ({
  left: `${s.x}px`, top: `${s.y}px`, width: `${s.w}px`,
  height: `${chips.value.rowH}px`, fontSize: `${chips.value.px}px`,
})
</script>

<template>
  <div class="fc-box" data-figure>
    <svg class="fc-bg" :viewBox="`0 0 ${W} ${H}`" :width="W" :height="H">
      <ellipse :cx="cx" :cy="cy" rx="110" ry="94" class="fc-halo fc-halo-1" />
      <circle :cx="cx" :cy="cy" r="84" class="fc-disc-1" />
    </svg>
    <div v-for="(s, i) in chips.segs" :key="i" class="fc-row" :style="rowStyle(s)">
      <span v-for="n in s.names" :key="n" class="fc-name fc-chip">{{ n }}</span>
    </div>
    <div class="fc-hero">
      <div class="fc-num">{{ total }}</div>
      <div class="fc-cap">{{ caption }}</div>
    </div>
  </div>
</template>

<style scoped>
.fc-box {
  position: relative;
  width: 884px;
  height: 420px;
  color: var(--ink);
  font-size: 18px;
  line-height: 1.2;

  --fc-edge: color-mix(in srgb, var(--brand) 45%, var(--paper));
}
.fc-bg { position: absolute; left: 0; top: 0; }
.fc-name { white-space: nowrap; }
.fc-row {
  position: absolute;
  display: flex;
  justify-content: space-evenly;
  align-items: center;
}

.fc-hero {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}
.fc-num {
  color: var(--brand);
  font-size: 104px;
  font-weight: 700;
  line-height: 0.9;
  letter-spacing: -0.02em;
}
.fc-cap {
  margin-top: 4px;
  color: var(--muted);
  font-size: 18px;
}

.fc-chip {
  box-sizing: border-box;
  padding: 0 0.4em;
  border: 1.5px solid var(--fc-edge);
  border-radius: 999px;
  line-height: 1.25;
  white-space: nowrap;
  background: var(--paper);
  box-shadow: 0 1px 3px rgb(33 37 41 / 0.16);
}

.fc-disc-1 { fill: var(--brand-tint); stroke: var(--brand); stroke-width: 3; }
.fc-halo { fill: none; stroke: var(--brand); }
.fc-halo-1 { stroke-width: 1.5; stroke-opacity: 0.45; }
</style>
