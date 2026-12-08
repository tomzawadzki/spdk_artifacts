/*
 * The markup of the texts that components take as data: `text` between
 * backquotes is code. The result is for v-html, so the rest is escaped.
 */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/* For an SVG <text>. */
export const svgCode = (s: string) => esc(s).replace(/`([^`]+)`/g, '<tspan class="c">$1</tspan>')

/* For HTML. */
export const htmlCode = (s: string) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>')

/* For HTML, with [text](url) as a link and **text** in bold too. */
export const htmlText = (s: string) => htmlCode(s)
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
