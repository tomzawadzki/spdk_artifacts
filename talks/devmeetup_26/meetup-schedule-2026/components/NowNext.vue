<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useNav } from '@slidev/client'

const props = defineProps<{ firstDay: string }>()
const root = ref<HTMLElement>()
const line = ref('')
const label = ref('')
const nav = useNav()

type Slot = { at: number, label: string, cell: HTMLElement, more: HTMLElement[] }
const marks = ['now', 'next', 'sch-open', 'sch-more', 'sch-end']

const warned = new Set<string>()
function warn(text: string) {
  if (!warned.has(text))
    console.warn(text)
  warned.add(text)
}

const minutes = (y: number, mo: number, d: number, h: number, mi: number) =>
  Date.UTC(y, mo - 1, d, h, mi) / 60000

function nowInPoland(): number {
  const q = new URLSearchParams(location.search).get('at')
    ?? new URLSearchParams(location.hash.split('?')[1] ?? '').get('at')
  const m = q?.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/)
  if (m)
    return minutes(+m[1], +m[2], +m[3], +m[4], +m[5])
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Warsaw', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(new Date()).map(x => [x.type, x.value]))
  return minutes(+p.year, +p.month, +p.day, +p.hour, +p.minute)
}

function slots(): Slot[] {
  const table = root.value?.closest('.slidev-layout')?.querySelector('.sch table')
  if (!table)
    return []
  const [y, mo, d] = props.firstDay.split('-').map(Number)
  const out: Slot[] = []
  const above = new Map<number, Slot | undefined>()
  for (const row of table.querySelectorAll('tbody tr')) {
    for (const cell of row.querySelectorAll<HTMLElement>('td')) {
      if (!cell.textContent!.trim()) {
        above.get(cell.cellIndex)?.more.push(cell)
        continue
      }
      let time = cell.querySelector('.sch-t')
      if (!time) {
        const walk = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT)
        let text = walk.nextNode()
        while (text && !text.textContent!.trim())
          text = walk.nextNode()
        const m = text?.textContent!.match(/^(\s*)(\d{1,2}:\d{2})(?=\s|$)/)
        if (!m) {
          warn(`schedule: no start time in "${cell.textContent!.trim()}", left out`)
          above.set(cell.cellIndex, undefined)
          continue
        }

        const range = document.createRange()
        range.setStart(text!, m[1].length)
        range.setEnd(text!, m[1].length + m[2].length)
        time = document.createElement('span')
        time.className = 'sch-t'
        range.surroundContents(time)
      }
      const [h, mi] = time.textContent!.split(':').map(Number)
      const at = minutes(y, mo, d + cell.cellIndex, h, mi)
      const prev = above.get(cell.cellIndex)
      if (h > 23 || mi > 59 || (prev && at <= prev.at)) {
        warn(`schedule: "${cell.textContent!.trim()}" is not a time after the slot above it, left out`)
        continue
      }
      const slot = {
        at,
        label: cell.textContent!.replace(time.textContent!, '').trim(),
        cell,
        more: [],
      }
      above.set(cell.cellIndex, slot)
      out.push(slot)
    }
  }
  return out.sort((a, b) => a.at - b.at)
}

function until(n: number): string {
  const d = Math.floor(n / 1440)
  const h = Math.floor(n % 1440 / 60)
  const m = String(n % 60).padStart(2, '0')
  return d ? `${d}d ${h}h ${m}m` : h ? `${h}h ${m}m` : `${n % 60}m`
}

function tick() {
  const all = slots()
  if (!all.length || nav.isPrintMode.value)
    return
  const t = nowInPoland()
  const i = all.findLastIndex(s => s.at <= t)
  for (const c of all[0].cell.closest('table')!.querySelectorAll('td'))
    c.classList.remove(...marks)

  const marked = all[Math.max(i, 0)]
  marked.cell.classList.add(i < 0 ? 'next' : 'now')
  if (marked.more.length) {
    marked.cell.classList.add('sch-open')
    for (const c of marked.more)
      c.classList.add('sch-more')
    marked.more.at(-1)!.classList.add('sch-end')
  }
  const next = all[i + 1]
  line.value = !next ? '' : i < 0 ? `Starts in ${until(next.at - t)}:` : `Next in ${until(next.at - t)}:`
  label.value = next ? next.label : 'The meetup is over.'
}

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  tick()
  timer = setInterval(tick, 15000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <p ref="root" class="nownext">{{ line }} <b>{{ label }}</b>&nbsp;</p>
</template>
