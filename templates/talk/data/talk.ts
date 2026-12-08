/*
 * The shape of the talk, which the theme reads (theme/deck.ts). A slide
 * names its section in its frontmatter as `part: n`, counted from 1, and
 * gets the section track at the bottom.
 *
 * For slides that exist once for each of several things, such as one
 * version per transport, list them in `variants` and give each version
 * `variant: <id>`. The versions of a slide follow each other in this
 * order. The theme has accent colours for vfio-user, tcp and rdma; a
 * deck gives any other variant its colour in its style.css.
 */
export const parts = ['One', 'Two', 'Three']

export const variants: readonly { id: string, label: string }[] = []

/* Optional: a line at the bottom right of each slide of a variant. */
export const proposed: Partial<Record<string, string>> = {}
