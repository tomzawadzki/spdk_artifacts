<script setup lang="ts">
/*
 * A sequence diagram whose lifelines sit in panels. The panels, the
 * lifelines, the text between two panels and the legend all come from
 * props. Text keeps its size: nothing is scaled.
 *
 * groups: two panels, left and right, each with its lifelines. A
 *   lifeline is addressed by its index over both panels, or by its id.
 *   Two diagrams that pass groups of the same shape get the same columns.
 *   The gutter is the column between the panels. 'G' as an arrow end is
 *   the gutter, regions are drawn in it and gap is written at its top. An
 *   arrow from the left panel ends on its left edge, one from the right
 *   panel on its right edge. Notes cannot use 'G'.
 * gap: lines of text at the top of the gutter.
 * legend: [{ kind, text, x }] under the panels. kind is an arrow kind or
 *   'region'. x is the place of the entry, so an entry that two diagrams
 *   share does not move.
 * label: the accessible name of the drawing.
 *
 * rows, top to bottom, one object each:
 *   { f, t, l }             an arrow from lifeline f to lifeline t
 *     k: 'call'             a call (the default)
 *        'msg'              a message between two panels
 *        'data'             a message that carries data
 *        'later'            asynchronous: it runs later
 *        'access'           a read or write of a region; f or t is 'G'
 *     via: n                the call passes through lifeline n
 *     n: false              no step number
 *     at: n                 appears at click n
 *   { note, f, t }          a box of text over lifelines f to t
 *     idle: true            grey: this side does nothing here
 *     w: px                 box width, when the text does not set it
 *   { h: px }               an empty row
 *   also: [ ... ]           more arrows or notes on the same row
 *   h: px                   row height, when the default does not fit
 *   lx, la                  where an arrow's label starts ('start', the
 *                           default with lx), is centred ('middle') or
 *                           ends ('end'), when the place the component
 *                           picks does not suit
 * In a label, `text` is code and | starts a new line. The types are in
 * types.ts.
 *
 * regions: [{ r: [first row, last row], l, at }] are boxes in the gutter,
 * with the lines of text l.
 *
 * Sizes, in px:
 * pitch: the height of a row with one line of text (27). A label line
 *   adds 17, a note is 18 for each line plus 14.
 * height: the height of the drawing (402). It is 884 wide, the text
 *   width of a slide. The panels end 26 above the bottom, and the legend
 *   is in those 26. A lifeline column is 116 wide. The panel titles and
 *   the lifeline heads take the top 66.
 *
 * Every numbered label has a slot of the same width for its number, so a
 * label does not move when its number gains a digit. An arrow that
 * appeared at the current click has a filled box behind its number. See
 * useStep for when a step counts as current.
 *
 * Label widths are measured with the fonts the labels are drawn in, once
 * the fonts have loaded. A lifeline that no arrow touches is drawn grey.
 * The component warns on the console when the rows do not fit the
 * panels, a note is wider than its panel, a region is too low for its
 * text, or a row names a lifeline or the gutter that does not exist.
 *
 * Colours, from CSS variables with the defaults in brackets:
 * --ink (#212529) text and calls, --graphite (#5C636A) secondary text,
 * --rule (#DEE2E6) panel borders, --brand (#2B497D) the box behind the
 * newest step, --accent (#3F6B2A), --accent-tint (#E9F0E3) and
 * --accent-ink (#2F5220) accent lifelines and messages, --data
 * (#9A6700), --data-tint (#FBF1DC) and --data-ink (#7A5200) data,
 * accesses and regions.
 * Fonts: --font-sans (inherited) and --font-mono (monospace), at
 * --seq-text (15px) and --seq-small (14px).
 * The host places the drawing; the component sets no position.
 */
import { computed, onMounted, onUnmounted, ref, shallowRef, useId } from 'vue'
import { svgCode as fmt } from '../composables/fmt'
import { useStep } from '../composables/useStep'
import type { SeqActor, SeqEnd, SeqGroup, SeqKey, SeqRegion, SeqRow, SeqStep } from './types'

const props = withDefaults(defineProps<{
  groups: SeqGroup[], rows: SeqRow[], regions?: SeqRegion[], gap?: string[], legend?: SeqKey[],
  label?: string, pitch?: number, height?: number,
}>(), { regions: () => [], gap: () => [], legend: () => [], label: '', pitch: 27, height: 402 })
const { shown, current } = useStep()
/*
 * Marker ids are per diagram. With one id for all, a browser resolves
 * url(#id) to the first diagram in the page, and draws no arrowhead
 * while that slide is hidden.
 */
const uid = 'sq' + useId().replace(/[^a-zA-Z0-9]/g, '')
const markers = { '--sq-a': `url(#${uid}-a)`, '--sq-o': `url(#${uid}-o)`, '--sq-v': `url(#${uid}-v)`, '--sq-m': `url(#${uid}-m)` }

const W = 884
const LANE = 116
const H = computed(() => props.height)
const AW = LANE - 8
const Y0 = 66
/*
 * The slot of a step number, two digits wide. The number ends NUMEND
 * into the slot, and the box behind it has 3 px on either side.
 */
const NUMW = 24
const NUMEND = 17
const DIGIT = 8.6
/* The baseline of a label's last line, above its arrow. */
const LABEL_UP = 7

const warned = new Set<string>()
const warn = (s: string) => { if (!warned.has(s)) { warned.add(s); console.warn('SeqDiagram: ' + s) } }

const geo = computed(() => {
  const PANEL: number[][] = []
  const X: number[] = []
  const grp: number[] = []
  const ids: Record<string, number> = {}
  const actors: SeqActor[] = []
  const widths = props.groups.map(g => g.actors.length * LANE)
  const free = (W - widths.reduce((a, b) => a + b, 0)) / Math.max(1, props.groups.length - 1)
  let x = 0
  props.groups.forEach((g, gi) => {
    PANEL.push([x, x + widths[gi]])
    g.actors.forEach((a, i) => {
      if (a.id) ids[a.id] = X.length
      X.push(x + LANE / 2 + i * LANE)
      grp.push(gi)
      actors.push(a)
    })
    x += widths[gi] + free
  })
  /* The gutter, or null with one panel. */
  const GX = PANEL.length > 1 ? [PANEL[0][1] + 8, PANEL[1][0] - 8] : null
  return { PANEL, X, grp, ids, actors, GX }
})
const isGap = (e: SeqEnd | undefined) => e === 'G'
const idx = (e: SeqEnd) => {
  const i = typeof e === 'number' ? e : geo.value.ids[e]
  if (i === undefined || i < 0 || i >= geo.value.X.length) {
    warn(`no lifeline ${JSON.stringify(e)}`)
    return undefined
  }
  return i
}

/*
 * Text widths. Until the component is mounted, and in a page without
 * canvas, they are estimated for Roboto at 15 px and Roboto Mono at
 * 14 px. Then they are measured with the fonts the probe texts get from
 * the stylesheet, again whenever a font finishes loading.
 */
const probe = ref<SVGGElement>()
const fonts = shallowRef<Record<string, string> | null>(null)
let ctx: CanvasRenderingContext2D | null = null
function readFonts() {
  const g = probe.value
  if (!g || !ctx)
    return
  const f = (sel: string) => {
    const s = getComputedStyle(g.querySelector(sel)!)
    return `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`
  }
  fonts.value = { ml: f('text.ml'), mlc: f('text.ml tspan.c'), nt: f('text.nt'), ntc: f('text.nt tspan.c') }
}
onMounted(() => {
  ctx = document.createElement('canvas').getContext('2d')
  readFonts()
  document.fonts?.ready.then(readFonts)
  document.fonts?.addEventListener('loadingdone', readFonts)
})
onUnmounted(() => document.fonts?.removeEventListener('loadingdone', readFonts))
function width(s: string, kind: 'ml' | 'nt') {
  const f = fonts.value
  let w = 0
  s.split('`').forEach((part, i) => {
    if (f && ctx) {
      ctx.font = f[kind + (i % 2 ? 'c' : '')]
      w += ctx.measureText(part).width
    } else {
      w += part.length * (i % 2 ? 8.4 : 7.3)
    }
  })
  return w
}

/* The panel of an end, -1 for the gutter. */
const side = (e: SeqEnd) => (isGap(e) ? -1 : geo.value.grp[idx(e) ?? -1])

const layout = computed(() => {
  const { PANEL, X, GX } = geo.value
  let y = Y0
  let num = 0
  const used = new Set<number>()
  const out: any[] = []
  const tops: number[] = []
  const bottoms: number[] = []
  for (const row of props.rows) {
    const steps: SeqStep[] = [row, ...(row.also || [])]
    const first = steps[0]
    const empty = first.note === undefined && first.f === undefined
    const lines0 = (first.note ?? first.l ?? '').split('|').length
    const h = row.h ?? (first.note !== undefined ? lines0 * 18 + 14 : props.pitch + (lines0 - 1) * 17)
    tops.push(y)
    bottoms.push(y + h)
    for (const s of empty ? [] : steps) {
      const hid = !shown(s.at)
      if (s.note !== undefined) {
        const t = s.t ?? s.f
        if (isGap(s.f) || isGap(t)) {
          warn(`the note "${s.note}" names the gutter, which notes cannot use`)
          continue
        }
        const fi = idx(s.f as SeqEnd)
        const ti = idx(t as SeqEnd)
        if (fi === undefined || ti === undefined)
          continue
        const lines = s.note.split('|')
        const bw = s.w ?? Math.max(...lines.map(l => width(l, 'nt'))) + 22
        const lo = Math.min(X[fi], X[ti])
        const hi = Math.max(X[fi], X[ti])
        const g = geo.value.grp[fi] === geo.value.grp[ti] ? PANEL[geo.value.grp[fi]] : [0, W]
        const bx = Math.max(g[0] + 3, Math.min(g[1] - 3 - bw, (lo + hi) / 2 - bw / 2))
        if (bw > g[1] - g[0] - 6)
          warn(`the note "${s.note}" is ${Math.round(bw)} px wide, its panel has ${g[1] - g[0] - 6}`)
        out.push({ type: 'note', idle: s.idle, lines, bx, bw, by: y + 3, bh: lines.length * 18 + 8, hid })
        continue
      }
      const k = s.k || 'call'
      const sf = side(s.f as SeqEnd)
      const st = side(s.t as SeqEnd)
      if (sf === undefined || st === undefined)
        continue
      if ((sf === -1 || st === -1) && !GX) {
        warn(`the arrow "${s.l}" ends in the gutter, and there is no second panel`)
        continue
      }
      /* For an arrow to or from the gutter, the panel of its other end. */
      const other = sf === -1 ? st : sf
      const xg = GX ? (other === 0 ? GX[0] : GX[1]) : 0
      const x1 = isGap(s.f) ? xg : X[idx(s.f as SeqEnd)!]
      const x2 = isGap(s.t) ? xg : X[idx(s.t as SeqEnd)!]
      for (const e of [s.f, s.t, s.via]) {
        if (e !== undefined && !isGap(e)) {
          const i = idx(e)
          if (i !== undefined)
            used.add(i)
        }
      }
      const ya = y + h - 7
      const texts = (s.l ?? '').split('|').filter(t => t !== '')
      const n = s.n === false ? 0 : ++num
      const lo = Math.min(x1, x2)
      const hi = Math.max(x1, x2)
      const mid = (lo + hi) / 2
      const ws = texts.map((t, i) => width(t, 'ml') + (i === 0 && n ? NUMW : 0))
      const w = Math.max(0, ...ws)
      /* A label stays in its panel, and out of the regions in the gutter. */
      let b0 = 4
      let b1 = W - 4
      if (sf === st || sf === -1 || st === -1) {
        b0 = PANEL[other][0] + 4
        b1 = PANEL[other][1] - 4
        if (GX && (sf === -1 || st === -1)) {
          if (other === 0)
            b1 = GX[0] - 7
          else
            b0 = GX[1] + 7
        }
      }
      let lx = mid
      let la = 'middle'
      if (s.lx !== undefined) {
        lx = s.lx
        la = s.la || 'start'
      } else if (mid - w / 2 < b0) {
        lx = b0
        la = 'start'
      } else if (mid + w / 2 > b1) {
        lx = b1
        la = 'end'
      }
      const lines = texts.map((t, i) => {
        const x = la === 'start' ? lx : la === 'end' ? lx - ws[i] : lx - ws[i] / 2
        return { t, x: x + (i === 0 && n ? NUMW : 0), y: ya - LABEL_UP - (texts.length - 1 - i) * 17 }
      })
      const nx = lines.length ? lines[0].x - NUMW : lx
      const ny = lines.length ? lines[0].y : ya - LABEL_UP
      out.push({
        type: 'arrow', cur: current(s.at), k, x1, x2: x2 + (x2 > x1 ? -1.5 : 1.5), ya, lines, n, nx, ny, hid,
        cross: sf !== st && sf !== -1 && st !== -1, via: s.via !== undefined && idx(s.via) !== undefined ? X[idx(s.via)!] : null,
      })
    }
    y += h
  }
  const boxes = GX ? props.regions.map((m) => {
    const y0 = tops[m.r[0]] + 4
    const y1 = bottoms[m.r[1]] - 4
    const lines = m.l.split('|')
    if ((lines.length - 1) * 17 + 14 > y1 - y0)
      warn(`the region "${m.l}" is ${y1 - y0} px high, its text needs ${(lines.length - 1) * 17 + 14}`)
    return { lines, y: y0, h: y1 - y0, ty: (y0 + y1) / 2 - (lines.length - 1) * 8.5 + 5, hid: !shown(m.at) }
  }) : []
  if (y > H.value - 26)
    warn(`the rows end at ${y}, the panels at ${H.value - 26}`)
  return { out, boxes, used, end: y }
})
</script>

<template>
  <div class="seq" :style="{ ...markers, width: W + 'px', height: H + 'px' }">
    <svg :viewBox="`0 0 ${W} ${H}`" :width="W" :height="H" xmlns="http://www.w3.org/2000/svg" role="img" :aria-label="label || undefined">
      <defs>
        <marker :id="uid + '-a'" viewBox="0 0 10 10" refX="9.5" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="hd-ink" /></marker>
        <marker :id="uid + '-o'" viewBox="0 0 10 10" refX="9.5" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto"><path d="M0,0 L10,5 L0,10" class="hd-open" /></marker>
        <marker :id="uid + '-v'" viewBox="0 0 10 10" refX="9.5" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="hd-accent" /></marker>
        <marker :id="uid + '-m'" viewBox="0 0 10 10" refX="9.5" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="hd-data" /></marker>
      </defs>

      <!-- Texts that the measurement reads its fonts from. -->
      <g ref="probe" class="probe" aria-hidden="true">
        <text class="ml">x<tspan class="c">x</tspan></text>
        <text class="nt">x<tspan class="c">x</tspan></text>
      </g>

      <rect v-for="(g, i) in groups" :key="'p' + i" :x="geo.PANEL[i][0]" y="0" :width="geo.PANEL[i][1] - geo.PANEL[i][0]" :height="H - 26" class="panel" />
      <text v-for="(g, i) in groups" :key="'g' + i" :x="geo.PANEL[i][0] + 8" y="16" class="gt">{{ g.title }}</text>
      <template v-if="geo.GX">
        <text v-for="(s, j) in gap" :key="'gap' + j" :x="(geo.GX[0] + geo.GX[1]) / 2" :y="38 + j * 17" class="between">{{ s }}</text>
      </template>

      <g v-for="(a, i) in geo.actors" :key="i" :class="{ unused: !layout.used.has(i) }">
        <line :x1="geo.X[i]" y1="62" :x2="geo.X[i]" :y2="H - 30" class="life" />
        <rect :x="geo.X[i] - AW / 2" y="24" :width="AW" height="38" class="actor" :class="{ accent: a.accent }" />
        <text :x="geo.X[i]" y="40" class="an" :class="{ c: a.mono }">{{ a.name }}</text>
        <text :x="geo.X[i]" y="56" class="as">{{ a.sub }}</text>
      </g>

      <template v-if="geo.GX">
        <g v-for="(b, i) in layout.boxes" :key="'b' + i" :class="{ hid: b.hid }">
          <rect :x="geo.GX[0]" :y="b.y" :width="geo.GX[1] - geo.GX[0]" :height="b.h" class="region" />
          <text v-for="(s, j) in b.lines" :key="j" :x="(geo.GX[0] + geo.GX[1]) / 2" :y="b.ty + j * 17" class="mt" :class="{ first: j === 0 }" v-html="fmt(s)" />
        </g>
      </template>

      <!--
        Labels first, then notes, then arrows. The outline of a label must
        not cover an arrowhead or the border of a note just above it.
      -->
      <template v-for="(r, i) in layout.out" :key="'t' + i">
        <g v-if="r.type === 'arrow'" :class="{ hid: r.hid, cur: r.cur }">
          <text v-for="(s, j) in r.lines" :key="j" :x="s.x" :y="s.y" class="ml" :class="[r.k, { cross: r.cross }]" v-html="fmt(s.t)" />
          <template v-if="r.n">
            <rect :x="r.nx + NUMEND - 3 - DIGIT * String(r.n).length" :y="r.ny - 14" :width="DIGIT * String(r.n).length + 6" height="18" rx="3" class="numbg" />
            <text :x="r.nx + NUMEND" :y="r.ny" class="num" :class="{ cross: r.cross }">{{ r.n }}</text>
          </template>
        </g>
      </template>
      <template v-for="(r, i) in layout.out" :key="'n' + i">
        <g v-if="r.type === 'note'" :class="{ hid: r.hid }">
          <rect :x="r.bx" :y="r.by" :width="r.bw" :height="r.bh" class="note" :class="{ idle: r.idle }" />
          <text v-for="(s, j) in r.lines" :key="j" :x="r.bx + r.bw / 2" :y="r.by + 18 + j * 18" class="nt" :class="{ idle: r.idle }" v-html="fmt(s)" />
        </g>
      </template>
      <g v-for="(r, i) in layout.out" :key="'a' + i" :class="{ hid: r.hid }">
        <template v-if="r.type === 'arrow'">
          <line :x1="r.x1" :y1="r.ya" :x2="r.x2" :y2="r.ya" :class="r.k" />
          <circle v-if="r.via !== null" :cx="r.via" :cy="r.ya" r="3.2" class="via" />
        </template>
      </g>

      <g class="key" :transform="`translate(0, ${H - 6})`">
        <g v-for="(e, i) in legend" :key="i" :transform="`translate(${e.x}, 0)`">
          <rect v-if="e.kind === 'region'" x="0" y="-13" width="22" height="15" class="region" />
          <line v-else x1="0" y1="-5" x2="26" y2="-5" :class="e.kind" />
          <text :x="e.kind === 'region' ? 28 : 32" y="0">{{ e.text }}</text>
        </g>
      </g>
    </svg>
  </div>
</template>

<style>
.seq {
  --_ink: var(--ink, #212529);
  --_graphite: var(--graphite, #5C636A);
  --_rule: var(--rule, #DEE2E6);
  --_brand: var(--brand, #2B497D);
  --_accent: var(--accent, #3F6B2A);
  --_accent-tint: var(--accent-tint, #E9F0E3);
  --_accent-ink: var(--accent-ink, #2F5220);
  --_data: var(--data, #9A6700);
  --_data-tint: var(--data-tint, #FBF1DC);
  --_data-ink: var(--data-ink, #7A5200);
  --_mono: var(--font-mono, ui-monospace, monospace);
  --_text: var(--seq-text, 15px);
  --_small: var(--seq-small, 14px);
}
.seq svg { display: block; overflow: visible; font-family: var(--font-sans, inherit); }
.seq .probe { visibility: hidden; }
.seq g.hid { opacity: 0; }
.seq g { transition: opacity 0.2s; }
.seq text { font-size: var(--_text); fill: var(--_ink); }
.seq .hd-ink { fill: var(--_ink); }
.seq .hd-open { fill: none; stroke: var(--_ink); stroke-width: 2; }
.seq .hd-accent { fill: var(--_accent); }
.seq .hd-data { fill: var(--_data); }
.seq .panel { fill: #F4F5F7; stroke: var(--_rule); }
.seq text.gt { font-weight: 700; fill: var(--_graphite); }
.seq text.between { text-anchor: middle; font-size: var(--_small); fill: var(--_graphite); }
.seq .actor { fill: #FFFFFF; stroke: var(--_graphite); stroke-width: 1.2; }
.seq .actor.accent { fill: var(--_accent-tint); stroke: var(--_accent); stroke-width: 1.8; }
.seq text.an { font-weight: 700; text-anchor: middle; }
.seq text.an.c { font-family: var(--_mono); font-size: var(--_small); }
.seq text.as { font-size: var(--_small); fill: var(--_graphite); text-anchor: middle; }
.seq .life { stroke: #ADB5BD; stroke-width: 1.2; }
.seq g.unused .actor { stroke: #C5CAD0; fill: #FAFAFB; stroke-width: 1.2; }
.seq g.unused text { fill: #8A9199; }
.seq g.unused .life { stroke: #D5D9DD; stroke-dasharray: 3 4; }
.seq line.call { stroke: var(--_ink); stroke-width: 1.5; marker-end: var(--sq-a); }
.seq line.msg { stroke: var(--_accent); stroke-width: 2; marker-end: var(--sq-v); }
.seq line.data { stroke: var(--_data); stroke-width: 2.2; marker-end: var(--sq-m); }
.seq line.later { stroke: var(--_ink); stroke-width: 1.5; stroke-dasharray: 2 4; marker-end: var(--sq-o); }
.seq line.access { stroke: var(--_data); stroke-width: 2.2; marker-end: var(--sq-m); }
.seq circle.via { fill: var(--_ink); }
.seq text.ml, .seq text.num { paint-order: stroke; stroke: #F4F5F7; stroke-width: 5px; stroke-linejoin: round; }
.seq text.ml.cross, .seq text.num.cross { stroke: #FFFFFF; }
.seq text.ml.msg { fill: var(--_accent-ink); }
.seq text.ml.data, .seq text.ml.access { fill: var(--_data-ink); }
.seq text.num { font-weight: 700; text-anchor: end; transition: fill 0.3s; }
/* The newest step: a box in the brand colour behind its number. Earlier steps keep their look. */
.seq .numbg { fill: var(--_brand); opacity: 0; transition: opacity 0.3s; }
.seq g.cur .numbg { opacity: 1; }
.seq g.cur text.num { fill: #FFFFFF; stroke: none; }
@media print {
  .seq g.cur .numbg { opacity: 0; }
  .seq g.cur text.num { fill: var(--_ink); stroke: #F4F5F7; }
}
@media (prefers-reduced-motion: reduce) {
  .seq g, .seq text.num, .seq .numbg { transition: none; }
}
.seq tspan.c { font-family: var(--_mono); font-size: var(--_small); }
.seq rect.region { fill: var(--_data-tint); stroke: var(--_data); stroke-width: 1.4; }
.seq text.mt { text-anchor: middle; font-size: var(--_small); }
.seq text.mt.first { font-weight: 700; }
.seq rect.note { fill: #FFFFFF; stroke: var(--_graphite); stroke-width: 1; }
.seq rect.note.idle { stroke: #ADB5BD; stroke-dasharray: 4 3; }
.seq text.nt { font-size: var(--_small); text-anchor: middle; }
.seq text.nt.idle { fill: var(--_graphite); }
.seq .key text { font-size: var(--_small); fill: var(--_graphite); }
</style>
