<script setup lang="ts">
/*
 * The one figure the mechanism slides are built on. Each mode draws the
 * same lanes in the same place, so a reader compares the slides directly.
 * Replace the lanes and segments with the threads and steps of the
 * mechanism, keep data-stable, and `npm run check` reports a slide where
 * the figure moved.
 *
 *   normal  the behaviour that works
 *   mode    the mode that fails, before it fails
 *   fails   how it fails
 *   fixed   with the fix
 *
 * Time is one grid shared by every lane: a segment has a start and an end
 * on it (`from`, `to`, 0 to 100), not a width, so a hand-off lines up
 * across lanes. A hand-off (`hands`) is an arrow from the sender's lane to
 * the recipient's at its time, named in the channel between the two lanes;
 * the recipient's segment starts there. Put lanes that hand off to each
 * other next to each other, so an arrow crosses no lane. The initiator's
 * lane is on top.
 *
 * Segment kinds have their own borders, so the lanes still read in black
 * and white and when a printer drops the fills. Text is at least 14 px.
 *
 * Each segment spans what its thread really does then: work that ends
 * (a namespace comes back, a call returns) ends there, and what follows
 * is drawn. A time written on a segment is what was measured, over what
 * was measured. The caption says the order is one possible order, and
 * who the lanes are; keep it unless the source fixes the order. Rewrite
 * the descriptions with the lanes.
 */
withDefaults(defineProps<{
  mode: 'normal' | 'mode' | 'fails' | 'fixed'
  caption?: string
}>(), { caption: 'One possible order: the initiator and two target threads' })

type Lane = 'init' | 'b' | 'a'
type Seg = { k: 'work' | 'other' | 'idle' | 'wait', from: number, to: number, t?: string }
type Hand = { at: number, from: Lane, to: Lane, t: string }
type Mode = { lanes: Record<Lane, Seg[]>, hands: Hand[], described: string }

const names: Record<Lane, string> = { init: 'Initiator', b: 'Thread B', a: 'Thread A' }
const order: Lane[] = ['init', 'b', 'a'] // top to bottom

const request: Hand = { at: 15, from: 'init', to: 'b', t: 'request' }
const modes: Record<string, Mode> = {
  normal: {
    lanes: {
      init: [{ k: 'other', from: 0, to: 15, t: 'sends' }, { k: 'wait', from: 15, to: 70, t: 'waits for the reply' }, { k: 'other', from: 70, to: 100, t: 'gets the reply' }],
      b: [{ k: 'idle', from: 0, to: 15, t: 'idle' }, { k: 'other', from: 15, to: 30, t: 'queues it' }, { k: 'wait', from: 30, to: 50, t: 'waits for A' }, { k: 'other', from: 50, to: 70, t: 'runs it, replies' }, { k: 'idle', from: 70, to: 100, t: 'idle' }],
      a: [{ k: 'work', from: 0, to: 30, t: 'step' }, { k: 'other', from: 30, to: 50, t: 'message to B' }, { k: 'work', from: 50, to: 100, t: 'step' }],
    },
    hands: [request, { at: 50, from: 'a', to: 'b', t: 'message' }, { at: 70, from: 'b', to: 'init', t: 'reply' }],
    described: 'One possible order of the initiator and two target threads. The initiator sends a request to thread B, which queues it and waits for thread A. Thread A runs a step and sends a message to B; B runs it and sends the reply to the initiator. A runs another step.',
  },
  mode: {
    lanes: {
      init: [{ k: 'other', from: 0, to: 15, t: 'sends' }, { k: 'wait', from: 15, to: 80, t: 'waits for the reply' }, { k: 'other', from: 80, to: 100, t: 'gets the reply' }],
      b: [{ k: 'idle', from: 0, to: 15, t: 'idle' }, { k: 'other', from: 15, to: 30, t: 'queues it' }, { k: 'wait', from: 30, to: 62, t: 'waits for A' }, { k: 'other', from: 62, to: 80, t: 'runs it, replies' }, { k: 'idle', from: 80, to: 100, t: 'idle' }],
      a: [{ k: 'idle', from: 0, to: 15, t: 'idle' }, { k: 'work', from: 15, to: 45, t: 'step' }, { k: 'other', from: 45, to: 62, t: 'message to B' }, { k: 'idle', from: 62, to: 100, t: 'idle' }],
    },
    hands: [request, { at: 62, from: 'a', to: 'b', t: 'message' }, { at: 80, from: 'b', to: 'init', t: 'reply' }],
    described: 'One possible order of the initiator and two target threads, in the mode that fails, before it fails. The initiator sends a request to thread B, which queues it and waits for thread A. Thread A is idle, runs a step and sends a message to B; B runs it and sends the reply to the initiator.',
  },
  fails: {
    lanes: {
      init: [{ k: 'other', from: 0, to: 15, t: 'sends' }, { k: 'wait', from: 15, to: 100, t: 'waits for the reply, none comes' }],
      b: [{ k: 'idle', from: 0, to: 15, t: 'idle' }, { k: 'other', from: 15, to: 30, t: 'queues it' }, { k: 'wait', from: 30, to: 100, t: 'waits for A, no message comes' }],
      a: [{ k: 'idle', from: 0, to: 15, t: 'idle' }, { k: 'work', from: 15, to: 100, t: 'step that keeps running' }],
    },
    hands: [request],
    described: 'One possible order of the initiator and two target threads, as it fails. The initiator sends a request to thread B, which queues it and waits for thread A. Thread A is idle, then runs a step that keeps running and never sends its message, so B never replies and the initiator waits until the end of the figure.',
  },
  fixed: {
    lanes: {
      init: [{ k: 'other', from: 0, to: 15, t: 'sends' }, { k: 'wait', from: 15, to: 80, t: 'waits for the reply' }, { k: 'other', from: 80, to: 100, t: 'gets the reply' }],
      b: [{ k: 'idle', from: 0, to: 15, t: 'idle' }, { k: 'other', from: 15, to: 30, t: 'queues it' }, { k: 'wait', from: 30, to: 62, t: 'waits for A' }, { k: 'other', from: 62, to: 80, t: 'runs it, replies' }, { k: 'idle', from: 80, to: 100, t: 'idle' }],
      a: [{ k: 'idle', from: 0, to: 15, t: 'idle' }, { k: 'work', from: 15, to: 45, t: 'bounded step' }, { k: 'other', from: 45, to: 62, t: 'message to B' }, { k: 'work', from: 62, to: 100, t: 'step' }],
    },
    hands: [request, { at: 62, from: 'a', to: 'b', t: 'message' }, { at: 80, from: 'b', to: 'init', t: 'reply' }],
    described: 'One possible order of the initiator and two target threads, with the fix. The initiator sends a request to thread B, which queues it and waits for thread A. Thread A is idle, runs a bounded step and sends a message to B; B runs it and sends the reply to the initiator. A runs another step.',
  },
}

// Lanes and the channels between them, in rem: lane i starts at i * (LANE + GAP). LANE is the
// height of a lane in every mode, so the figure keeps its place. Raise it until the mechanism
// slide with the longest body still fits, so the figure takes the height the slides have free.
const LANE = 3.7
const GAP = 1.5
// A hand-off runs from the sender's lane edge to the recipient's, across the channel.
const handStyle = (h: Hand) => {
  const i = Math.min(order.indexOf(h.from), order.indexOf(h.to))
  return { left: `${h.at}%`, top: `${i * (LANE + GAP) + LANE - 0.35}rem`, height: `${GAP + 0.7}rem` }
}
const handDir = (h: Hand) => order.indexOf(h.to) > order.indexOf(h.from) ? 'mech-down' : 'mech-up'
</script>

<template>
  <div class="mech" data-stable="mechanism" role="img" :aria-label="modes[mode].described" :style="{ '--mech-lane': `${LANE}rem` }">
    <div class="mech-cap">{{ caption }}</div>
    <div class="mech-body">
      <div class="mech-names">
        <div v-for="l in order" :key="l" class="mech-who">{{ names[l] }}</div>
      </div>
      <div class="mech-lanes">
        <div v-for="l in order" :key="l" class="mech-track">
          <div
            v-for="(s, i) in modes[mode].lanes[l]" :key="i" class="mech-seg" :class="`mech-${s.k}`"
            :style="{ left: `${s.from}%`, width: `calc(${s.to - s.from}% - 3px)` }"
          >
            {{ s.t }}
          </div>
        </div>
        <div v-for="(h, i) in modes[mode].hands" :key="`h${i}`" class="mech-hand" :class="handDir(h)" :style="handStyle(h)">
          <span class="mech-hand-t">{{ h.t }}</span>
        </div>
      </div>
    </div>
    <div class="mech-key">
      <span><i class="mech-work" /> the step</span>
      <span><i class="mech-other" /> other work</span>
      <span><i class="mech-idle" /> idle</span>
      <span><i class="mech-wait" /> waiting</span>
      <span><i class="mech-hand-key" /> hand-off</span>
      <span class="mech-time">time, not to scale</span>
    </div>
  </div>
</template>

<style scoped>
/*
 * Classes start with mech-: Slidev's UnoCSS gives a class named like one of its utilities
 * (fixed, hidden, flex, border...) that utility's CSS. Green (--accent) means "with the fix"
 * in a review deck, so other work is white with a plain grey border.
 */
.mech { margin: 0.6rem 0 1.2rem; font-size: 0.875rem; width: calc(980px - 6rem); }
.mech-cap { color: var(--muted); margin-bottom: 0.3rem; }
.mech-body { display: grid; grid-template-columns: 8rem minmax(0, 1fr); }
.mech-names { display: flex; flex-direction: column; gap: 1.5rem; }
.mech-who { height: var(--mech-lane); display: flex; align-items: center; font-weight: 700; }
.mech-lanes { position: relative; display: flex; flex-direction: column; gap: 1.5rem; }
.mech-track { position: relative; height: var(--mech-lane); border-top: 1px solid var(--rule); border-bottom: 1px solid var(--rule); box-sizing: border-box; }
.mech-seg { position: absolute; top: 0.3rem; height: calc(var(--mech-lane) - 0.6rem); display: flex; align-items: center; padding: 0 0.45rem; white-space: nowrap; overflow: hidden; box-sizing: border-box; }
.mech-work { background: var(--brand-tint); border: 2.5px solid var(--brand); font-weight: 700; }
.mech-other { background: #fff; border: 2px solid var(--muted); }
.mech-idle { border: 1px dashed var(--muted); color: var(--muted); }
.mech-wait { background: var(--panel); border: 2px dotted var(--ink); }
/* A hand-off: a dark line with an arrowhead at the recipient's end, and its name beside it. */
.mech-hand { position: absolute; width: 0; border-left: 2px solid var(--ink); margin-left: -2.5px; z-index: 1; }
.mech-hand::after { content: ''; position: absolute; left: -6px; border: 5px solid transparent; }
.mech-down::after { bottom: -2px; border-top: 8px solid var(--ink); border-bottom: 0; }
.mech-up::after { top: -2px; border-bottom: 8px solid var(--ink); border-top: 0; }
.mech-hand-t { position: absolute; left: 0.35rem; top: 50%; transform: translateY(-50%); white-space: nowrap; font-style: italic; }
.mech-key { display: flex; gap: 1.3rem; margin-top: 0.45rem; color: var(--muted); align-items: center; }
.mech-key i { display: inline-block; width: 0.9rem; height: 0.65rem; margin-right: 0.3rem; box-sizing: border-box; }
.mech-key i.mech-hand-key { width: 0; height: 0.9rem; border-left: 2px solid var(--ink); margin: 0 0.45rem 0 0.4rem; }
.mech-key .mech-time { margin-left: auto; }
</style>
