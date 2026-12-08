<script setup lang="ts">
import type { SeqGroup, SeqKey, SeqRegion, SeqRow } from '@theme/components/types'

withDefaults(defineProps<{ rows: SeqRow[], mem?: SeqRegion[], pitch?: number }>(), { mem: () => [], pitch: 27 })

const groups: SeqGroup[] = [
  { title: 'QEMU and its guest', actors: [
    { name: 'application', sub: 'in the guest' },
    { name: 'NVMe driver', sub: 'in the guest' },
    { name: 'vfio-user', sub: 'in QEMU', accent: true }] },
  { title: 'Target application', actors: [
    { name: 'vfio-user', sub: 'transport', accent: true },
    { name: 'lib/nvmf', sub: 'generic code', mono: true },
    { name: 'bdev', sub: 'and its drive' }] },
]
const gap = ['UNIX socket,', 'shared memory']
const legend: { kind: SeqKey['kind'], text: string, x: number }[] = [
  { kind: 'call', text: 'call', x: 0 },
  { kind: 'msg', text: 'socket message', x: 90 },
  { kind: 'later', text: 'runs later', x: 340 },
  { kind: 'access', text: 'memory access', x: 480 },
  { kind: 'region', text: 'shared memory', x: 680 },
]
</script>

<template>
  <SeqDiagram :groups="groups" :gap="gap" :legend="legend" :rows="rows" :regions="mem" :pitch="pitch" :height="412" />
</template>
