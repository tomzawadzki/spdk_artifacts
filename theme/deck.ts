/*
 * The shape of a talk, from the deck's own data/talk.ts, if it has one:
 *
 *   export const parts = ['Layers', 'Terms', ...]
 *       The sections in the order they are told. A slide with `part: n`
 *       in its frontmatter gets the section track at the bottom, with
 *       section n (from 1) marked.
 *   export const variants = [{ id: 'tcp', label: 'TCP' }, ...]
 *       What a slide can exist once for. A slide with `variant: <id>`
 *       gets the names at the top right, Shift+1 to Shift+n turn a
 *       variant off and on, and every move skips the slides of a variant
 *       that is off. See composables/variants.ts.
 *   export const proposed = { <id>: 'One line at the bottom right' }
 *       Optional: a line for each slide of that variant.
 *
 * A deck without data/talk.ts gets none of this. Vite's root is the
 * deck's directory, so /data/talk.ts is the deck's file.
 */
type Variant = { readonly id: string, readonly label: string }
type Talk = { parts?: readonly string[], variants?: readonly Variant[], proposed?: Readonly<Record<string, string>> }

const talk = (Object.values(import.meta.glob('/data/talk.ts', { eager: true }))[0] ?? {}) as Talk

export const parts: readonly string[] = talk.parts ?? []
export const variants: readonly Variant[] = talk.variants ?? []
export const proposed: Readonly<Record<string, string>> = talk.proposed ?? {}
