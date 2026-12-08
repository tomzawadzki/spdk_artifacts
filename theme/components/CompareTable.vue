<script setup lang="ts">
/*
 * A table whose first columns are the same for every variant and whose
 * last column is the variant's. Every row has room for the same number
 * of lines, so the rows are at the same place for every variant whatever
 * the text of the last column.
 *
 * columns: the headings. {variant} in a heading is replaced by
 *   variantLabel, or by variant when variantLabel is not given.
 * rows: [{ head, cells, by }]. head is the first cell, cells are the
 *   other shared ones, and by maps a variant to its cell: a text, or
 *   { text, muted } for a cell that says there is nothing to say. A row
 *   without a cell for the variant gets an empty muted cell, and the
 *   component warns on the console.
 * widths: the width of each shared column.
 * Every row has room for two lines of text.
 * In a cell, `text` between backquotes is code. The types are in
 * types.ts.
 *
 * Colours, from CSS variables with the defaults in brackets: --graphite
 * (#5C636A) the headings and muted cells, --accent (#3F6B2A) the heading
 * of the last column. --compare-size (0.78em) is the font size of the
 * table. A stylesheet whose own table rules are more specific has to set
 * the size and the cell padding again.
 */
import { computed } from 'vue'
import { htmlCode as fmt } from '../composables/fmt'
import type { CompareRow } from './types'

const props = withDefaults(defineProps<{
  columns: string[], rows: CompareRow[], variant: string, variantLabel?: string, widths?: string[],
}>(), { widths: () => [] })

const lines = computed(() => props.rows.map((r) => {
  const c = r.by[props.variant]
  if (c === undefined)
    console.warn(`CompareTable: the row "${r.head}" has no cell for ${props.variant}`)
  return { ...r, last: c === undefined ? { text: '', muted: true } : typeof c === 'string' ? { text: c, muted: false } : c }
}))
</script>

<template>
  <table class="compare-table">
    <thead>
      <tr>
        <th v-for="(c, i) in columns" :key="i" :class="{ accent: i === columns.length - 1 }" :style="{ width: widths[i] }">
          {{ c.replace('{variant}', variantLabel ?? variant) }}
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(r, i) in lines" :key="i">
        <td class="head">{{ r.head }}</td>
        <td v-for="(c, j) in r.cells" :key="j" v-html="fmt(c)" />
        <td :class="{ muted: r.last.muted }" v-html="fmt(r.last.text)" />
      </tr>
    </tbody>
  </table>
</template>

<style>
.compare-table { width: 100%; font-size: var(--compare-size, 0.78em); table-layout: fixed; }
.compare-table th { text-align: left; color: var(--graphite, #5C636A); }
.compare-table th.accent { color: var(--accent, #3F6B2A); }
.compare-table td.head { font-weight: 700; }
.compare-table td {
  line-height: 1.3; padding-top: 0.32em; padding-bottom: 0.32em;
  height: calc(2 * 1.3em + 0.76em); box-sizing: border-box;
}
.compare-table td code { white-space: normal; word-break: break-word; }
.compare-table td.muted { color: var(--graphite, #5C636A); }
</style>
