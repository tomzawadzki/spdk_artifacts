<script setup lang="ts">
/*
 * Two target poll group threads while nvmf_subsystem_add_ns pauses the
 * subsystem. Every mode draws the same two lanes, so a reader can compare
 * the four slides directly. Time runs left to right and is not to scale.
 *
 *   poll   polled mode: the reactor polls each CQ once per iteration
 *   intr   interrupt mode: the CQ fd wakes the thread, the callback
 *          polls until a poll completes no SEND
 *   stall  master under the hotplug load: the callback does not return
 *   fixed  with the series: at most 8 polls per callback, then the
 *          eventfd calls it again
 */
defineProps<{ mode: 'poll' | 'intr' | 'stall' | 'fixed' }>()

type Seg = { k: 'cq' | 'run' | 'idle' | 'wait' | 'mark', w: number, t?: string }
const lanes: Record<string, { a: Seg[], b: Seg[] }> = {
  poll: {
    a: [
      { k: 'cq', w: 9, t: 'poll CQ' }, { k: 'run', w: 5 }, { k: 'cq', w: 9, t: 'poll CQ' },
      { k: 'run', w: 13, t: 'pause msg' }, { k: 'cq', w: 9, t: 'poll CQ' }, { k: 'run', w: 5 },
      { k: 'cq', w: 9, t: 'poll CQ' }, { k: 'run', w: 5 }, { k: 'cq', w: 9, t: 'poll CQ' }, { k: 'run', w: 5 },
      { k: 'cq', w: 9, t: 'poll CQ' }, { k: 'run', w: 5 },
    ],
    b: [{ k: 'run', w: 4 }, { k: 'wait', w: 35, t: 'admin paused' }, { k: 'run', w: 59, t: 'resumed, Keep Alive runs' }],
  },
  intr: {
    a: [
      { k: 'idle', w: 8, t: 'epoll' }, { k: 'cq', w: 26, t: 'CQ callback, until rc <= 0' },
      { k: 'run', w: 12, t: 'pause msg' }, { k: 'idle', w: 12, t: 'epoll' },
      { k: 'cq', w: 18, t: 'CQ callback' }, { k: 'idle', w: 20, t: 'epoll' },
    ],
    b: [{ k: 'run', w: 4 }, { k: 'wait', w: 45, t: 'admin paused' }, { k: 'run', w: 49, t: 'resumed, Keep Alive runs' }],
  },
  stall: {
    a: [
      { k: 'idle', w: 8, t: 'epoll' },
      { k: 'cq', w: 90, t: 'CQ callback, SENDs keep it running. Pause for A waits behind it.' },
    ],
    b: [
      { k: 'run', w: 4 }, { k: 'wait', w: 58, t: 'admin paused, Keep Alive queues' },
      { k: 'mark', w: 36, t: 'Keep Alive timeout on B' },
    ],
  },
  fixed: {
    a: [
      { k: 'idle', w: 8, t: 'epoll' }, { k: 'cq', w: 20, t: 'CQ callback, 8 polls' },
      { k: 'run', w: 12, t: 'pause msg' }, { k: 'cq', w: 20, t: 'eventfd callback' },
      { k: 'run', w: 8 }, { k: 'cq', w: 20, t: 'eventfd callback' }, { k: 'run', w: 7 },
    ],
    b: [{ k: 'run', w: 4 }, { k: 'wait', w: 42, t: 'admin paused' }, { k: 'run', w: 52, t: 'resumed, Keep Alive runs' }],
  },
}
</script>

<template>
  <div class="tl">
    <div class="cap">Two of three poll group threads, one possible order</div>
    <div class="row">
      <div class="who">Poll group A<br><span>CQ of the busy I/O qpair</span></div>
      <div class="track">
        <div v-for="(s, i) in lanes[mode].a" :key="i" class="seg" :class="s.k" :style="{ flexBasis: `${s.w}%` }">{{ s.t }}</div>
      </div>
    </div>
    <div class="row">
      <div class="who">Poll group B<br><span>admin qpair</span></div>
      <div class="track">
        <div v-for="(s, i) in lanes[mode].b" :key="i" class="seg" :class="s.k" :style="{ flexBasis: `${s.w}%` }">{{ s.t }}</div>
      </div>
    </div>
    <div class="key">
      <span><i class="cq" /> polling the CQ</span>
      <span><i class="run" /> messages and timers</span>
      <span><i class="idle" /> waiting in epoll</span>
      <span><i class="wait" /> admin commands paused</span>
      <span class="time">time, not to scale</span>
    </div>
  </div>
</template>

<style scoped>
/*
 * Each kind of segment has its own border, so the lanes still read in black
 * and white and when a printer drops the background fills.
 */
.tl { margin: 0.6rem 0 1.4rem; font-size: 0.8rem; width: calc(980px - 5.2rem); }
.row { display: grid; grid-template-columns: 9.5rem minmax(0, 1fr); align-items: center; height: 3.3rem; border-top: 1px solid var(--rule); }
.row:nth-child(3) { border-bottom: 1px solid var(--rule); }
.who { font-weight: 700; line-height: 1.2; }
.who span { font-weight: 400; color: var(--muted); }
.track { display: flex; height: 2.5rem; gap: 3px; }
.seg { flex-grow: 0; flex-shrink: 0; display: flex; align-items: center; padding: 0 0.45rem; white-space: nowrap; overflow: hidden; color: var(--heading); box-sizing: border-box; }
.cq { background: #c9d5ea; border: 2.5px solid var(--brand); font-weight: 700; }
.run { background: #d5e8c8; border: 2px solid var(--accent); }
.idle { background: repeating-linear-gradient(135deg, #fff 0 4px, #e9ecef 4px 8px); border: 1px dashed #6c757d; color: var(--muted); }
.wait { background: #e9ecef; border: 2px dotted var(--ink); }
.seg.mark { background: none; border: none; border-left: 4px solid var(--ink); font-weight: 700; }
.key { display: flex; gap: 1.3rem; margin-top: 0.45rem; color: var(--muted); align-items: center; }
.key i { display: inline-block; width: 0.9rem; height: 0.65rem; margin-right: 0.3rem; vertical-align: -0.05rem; box-sizing: border-box; }
.key i.cq { border-width: 2px; }
.key .time { margin-left: auto; }
.cap { color: var(--muted); margin-bottom: 0.25rem; }
</style>
