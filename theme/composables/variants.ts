import { computed, reactive, watch, type Ref } from 'vue'
import type { Router } from 'vue-router'
// @ts-expect-error a virtual module of vite-plugin-vue-server-ref, which Slidev's dev server runs
import serverOff from 'server-ref:variants-off'

/*
 * Slides that come in variants, and turning a variant off.
 *
 * A slide names its variant in its frontmatter, as `variant: b`. A group
 * is a run of consecutive slides that each have a variant, and a new
 * group starts where a variant repeats. A slide without a variant is
 * generic. A variant slide with click steps states them as `clicks: n`,
 * so a move back onto it can start at its last click before it is drawn.
 *
 * The variants that are off are the same in every window of the deck.
 * With Slidev's dev server they are a server ref, which the server keeps
 * and sends to every page it serves. In a build, the windows of one
 * browser share them through a BroadcastChannel, and a window that opens
 * asks the others. Slidev's shared state cannot hold them: a viewer
 * window outside localhost never writes the slide number into it, so
 * sending it from there would move the other windows to slide 1.
 *
 * Their slides are skipped by a router guard, so every way of moving
 * skips them: the keys, the arrows of the navigation bar and of the
 * presenter view, `g` and the overview. A move onto a skipped slide next
 * to the current one goes on in the same direction. A longer jump goes
 * to the version of that slide in the next variant that is on, else in
 * the previous one. A print and an export have every slide.
 */
declare const __SLIDEV_HAS_SERVER__: boolean

function offStore() {
  const state = reactive({ off: [] as string[] })
  let send: (off: string[]) => void
  if (__SLIDEV_HAS_SERVER__ && import.meta.hot) {
    watch(serverOff, (v) => { state.off = Array.isArray(v) ? [...v] : [] }, { immediate: true })
    send = (off) => { serverOff.value = off }
  }
  else {
    const bc = new BroadcastChannel(`variants-off:${location.pathname}`)
    bc.onmessage = (e: MessageEvent) => {
      if (e.data === 'ask')
        bc.postMessage([...state.off])
      else if (Array.isArray(e.data))
        state.off = [...e.data]
    }
    bc.postMessage('ask')
    send = off => bc.postMessage(off)
  }
  /* The state changes at once, so a move that follows sees it. */
  return { state, set: (off: string[]) => { state.off = off; send(off) } }
}

type Slide = { no: number, meta?: { slide?: { frontmatter?: Record<string, any> }, __clicksContext?: { total: number } } }
type Nav = { go: (no: number, clicks?: number) => unknown, currentSlideNo: Ref<number>, clicks: Ref<number> }

export function useVariants(slides: Ref<readonly Slide[]>, order: readonly string[]) {
  const store = offStore()
  const off = computed(() => store.state.off)
  const isOn = (v: string) => !off.value.includes(v)
  const fm = (no: number) => slides.value[no - 1]?.meta?.slide?.frontmatter ?? {}
  const variantOf = (no: number) => fm(no).variant as string | undefined

  /* groups[i] maps each variant of the group of slide i + 1 to its slide. */
  const groups = computed(() => {
    let cur: Record<string, number> | undefined
    return slides.value.map((s) => {
      const v = variantOf(s.no)
      if (!v)
        return (cur = undefined)
      if (!cur || v in cur)
        cur = {}
      cur[v] = s.no
      return cur
    })
  })
  const siblingOf = (no: number, v: string) => groups.value[no - 1]?.[v]
  const shown = (no: number) => !variantOf(no) || isOn(variantOf(no)!)

  function step(no: number, dir: 1 | -1) {
    for (let n = no + dir; n >= 1 && n <= slides.value.length; n += dir) {
      if (shown(n))
        return n
    }
  }
  /* Slide no if shown, else its version in the next variant that is on, else in the previous one. */
  function nearest(no: number) {
    if (shown(no))
      return no
    const i = order.indexOf(variantOf(no)!)
    const on = order.filter(v => isOn(v) && siblingOf(no, v) !== undefined)
    const v = on.find(x => order.indexOf(x) > i) ?? on[on.length - 1]
    return v === undefined ? undefined : siblingOf(no, v)
  }
  const lastClick = (no: number) => slides.value[no - 1]?.meta?.__clicksContext?.total ?? fm(no).clicks ?? 0

  /*
   * The click a jump to another variant of the slide asks for. The target
   * may have fewer clicks. Until the click changes, a jump back asks for
   * the click the first jump asked for.
   */
  let asked = { group: undefined as object | undefined, clicks: 0, got: 0 }

  return {
    isOn,
    siblingOf,
    off,
    /* Turns variant v on or off, and moves off the current slide if it is now skipped. */
    toggle(nav: Nav, v: string) {
      const no = nav.currentSlideNo.value
      if (!isOn(v))
        store.set(off.value.filter(x => x !== v))
      else if (order.filter(isOn).length > 1)
        store.set([...off.value, v])
      const t = nearest(no)
      if (t !== undefined && t !== no)
        nav.go(t, nav.clicks.value)
    },
    /* Goes to the slide of variant v in the current group, at the same click. */
    select(nav: Nav, v: string) {
      const no = nav.currentSlideNo.value
      const t = siblingOf(no, v)
      if (t === undefined || t === no || !isOn(v))
        return
      const group = groups.value[no - 1]
      const clicks = asked.group === group && asked.got === nav.clicks.value ? asked.clicks : nav.clicks.value
      const got = Math.min(clicks, lastClick(t))
      asked = { group, clicks, got }
      nav.go(t, got)
    },
    guard(router: Router) {
      router.beforeEach((to, from) => {
        const no = Number(to.params.no)
        if (!['play', 'presenter'].includes(to.name as string) || 'print' in to.query || !no || shown(no))
          return true
        const was = Number(from.params.no)
        let t = nearest(no)
        let clicks = to.query.clicks
        if (Math.abs(no - was) === 1) {
          t = step(no, no > was ? 1 : -1)
          clicks = no < was && t && lastClick(t) ? String(lastClick(t)) : undefined
        }
        return t === undefined ? false : { name: to.name!, params: { ...to.params, no: String(t) }, query: { ...to.query, clicks } }
      })
    },
  }
}
