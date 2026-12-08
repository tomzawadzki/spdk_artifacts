/*
 * The prop types of the drawings in this directory, for the code that
 * builds their data. Each component describes its props in the comment
 * at its top.
 */

/* SeqDiagram */

/* A lifeline, by its index over all panels or by its id, or 'G' for the gutter. */
export type SeqEnd = number | string
export type SeqKind = 'call' | 'msg' | 'data' | 'later' | 'access'
export type SeqStep = {
  f?: SeqEnd, t?: SeqEnd, via?: SeqEnd, l?: string, k?: SeqKind, n?: boolean, at?: number,
  note?: string, idle?: boolean, w?: number, lx?: number, la?: 'start' | 'middle' | 'end',
}
export type SeqRow = SeqStep & { also?: SeqStep[], h?: number }
export type SeqRegion = { r: [number, number], l: string, at?: number }
export type SeqActor = { id?: string, name: string, sub?: string, mono?: boolean, accent?: boolean }
export type SeqGroup = { title: string, actors: SeqActor[] }
export type SeqKey = { kind: SeqKind | 'region', text: string, x: number }

/* StateGrid */

export type StateItem = { name: string, states: Record<string, string>, count?: number }
export type StateSection = { title: string, items: StateItem[] }
export type StateDef = { key: string, cls: 'filled' | 'tint' | 'unset' }

/* LayerStack */

export type LayerStyle = 'plain' | 'accent' | 'dashed'
export type Layer = { id?: string, text: string, style?: LayerStyle, bold?: boolean }
export type LayerColumn = { title: string, layers: Layer[], above?: { text: string, link?: string }, below?: { text: string } }
export type LayerLink = { from: string, to: string, lines: string[] }
export type LayerKey = { style: LayerStyle, text: string, x: number }

/* CompareTable */

export type CompareCell = string | { text: string, muted?: boolean }
export type CompareRow = { head: string, cells: string[], by: Record<string, CompareCell> }
