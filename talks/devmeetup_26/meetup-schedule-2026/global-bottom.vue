<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sharedState, useNav } from '@slidev/client'
import { syncDirections } from '@slidev/client/state/storage.ts'

const nav = useNav()
const route = useRoute()
const router = useRouter()
const loaded = Date.now()
const PAUSE = 5 * 60 * 1000
let stepping = false
let pausedUntil = 0
let loopEdited = 0
let since = Date.now()
let restore: (() => void) | undefined
let ticker: ReturnType<typeof setInterval> | undefined

const fromSearch = new URLSearchParams(location.search).get('loop')
const fromRoute = computed(() => {
  const v = route.query.loop
  return v === undefined ? null : String(Array.isArray(v) ? v[0] ?? '' : v ?? '')
})
const off = ref(false)
const param = computed(() => off.value ? null : fromRoute.value ?? fromSearch)
const seconds = computed(() => {
  const n = Number(param.value)
  if (!param.value || !Number.isFinite(n) || n > 3600)
    return 20
  return Math.max(5, n)
})
const active = computed(() => param.value !== null && !nav.isPresenter.value && !nav.isPrintMode.value)

const label = ref('')
let labelTimer: ReturnType<typeof setTimeout> | undefined
function say(text: string) {
  label.value = text
  clearTimeout(labelTimer)
  labelTimer = setTimeout(() => { label.value = '' }, 3000)
}

watch(() => [nav.currentSlideNo.value, nav.clicks.value], () => {
  since = Date.now()

  if (!stepping && Date.now() - loaded > 3000 && Date.now() - loopEdited > 1000)
    pausedUntil = Date.now() + PAUSE
})

watch(() => sharedState.lastUpdate?.time, () => {
  if (sharedState.lastUpdate?.type === 'presenter' && Date.now() - loaded > 3000)
    pausedUntil = Date.now() + PAUSE
})

watch(active, (on) => {
  if (on && !restore) {
    const send = syncDirections.value.viewerSend
    syncDirections.value = { ...syncDirections.value, viewerSend: false }
    restore = () => {
      const stored = JSON.parse(localStorage.getItem('slidev-sync-directions') ?? '{}')
      syncDirections.value = { ...syncDirections.value, ...stored, viewerSend: send }
      removeEventListener('pagehide', restore!)
      restore = undefined
    }
    addEventListener('pagehide', restore)
    since = Date.now()
  }
  else if (!on) {
    restore?.()
  }
}, { immediate: true })

async function step(move: () => Promise<unknown> | unknown) {
  stepping = true
  try {
    await move()
  }
  finally {
    setTimeout(() => { stepping = false }, 0)
  }
}

async function reloadIfOnline() {
  try {
    const r = await fetch(location.href.replace(/#.*$/, ''), { cache: 'no-store' })

    if (r.ok && active.value && Date.now() >= pausedUntil)
      location.reload()
  }
  catch {}
}

function tick() {
  if (!active.value || Date.now() < pausedUntil)
    return
  const dwell = seconds.value * 1000 * (nav.currentSlideNo.value === 1 ? 2 : 1)
  if (Date.now() - since < dwell)
    return
  since = Date.now()
  if (nav.hasNext.value)
    step(() => nav.next())
  else if (Date.now() - loaded > 10 * 60 * 1000)
    step(() => nav.go(1)).then(reloadIfOnline)
  else
    step(() => nav.go(1))
}

function onKey(e: KeyboardEvent) {
  if (e.key.toLowerCase() !== 'l' || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)
    return
  const t = e.target as HTMLElement | null
  if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)))
    return
  if (nav.isPresenter.value || nav.isPrintMode.value)
    return
  const on = !active.value
  off.value = !on
  const query = { ...route.query }
  if (on)
    query.loop = query.loop ?? ''
  else
    delete query.loop
  router.replace({ query })
  if (on) {
    pausedUntil = 0
    since = Date.now()
  }
  say(on ? `Loop on, ${seconds.value} s` : 'Loop off')
}

watch(fromRoute, (v, old) => {
  if (v !== null && old === null) {
    off.value = false
    loopEdited = Date.now()
    pausedUntil = 0
    since = Date.now()
  }
})

onMounted(() => {
  ticker = setInterval(tick, 1000)
  addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  clearInterval(ticker)
  clearTimeout(labelTimer)
  removeEventListener('keydown', onKey)
  restore?.()
})
</script>

<template>
  <div v-if="label" class="loop-label">{{ label }}</div>
</template>

<style>
.loop-label {
  position: absolute;
  right: 12px;
  bottom: 10px;
  padding: 2px 8px;
  border: 1px solid var(--rule);
  border-radius: 3px;
  background: var(--paper);
  color: var(--muted);
  font-size: 14px;
  z-index: 10;
}
@media print { .loop-label { display: none; } }
</style>
