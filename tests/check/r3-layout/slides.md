---
theme: ../../../theme
title: r3-layout
---

# One-axis clipping

<div style="width: 100px; height: 40px; overflow-x: visible; overflow-y: clip">
<span style="white-space: nowrap">This intentionally extends the narrow container horizontally</span>
</div>

<div style="width: 100px; height: 10px; overflow-x: visible; overflow-y: clip">
<span>Vertical clip</span>
</div>

<div style="width: 100px; height: 10px; overflow-x: clip; overflow-y: visible">
<span style="white-space: nowrap">Horizontal clip here</span>
</div>

<div style="width: 100px; height: 10px; overflow-x: clip; overflow-y: visible">
<span>Visible Y</span>
</div>

---

# SVG geometry

<svg aria-label="Outer clipping" width="100" height="75" viewBox="0 0 100 75">
  <defs>
    <rect id="in-defs" width="400" height="30"/>
    <symbol id="in-symbol"><rect width="400" height="30"/></symbol>
    <pattern id="in-pattern"><rect width="400" height="30"/></pattern>
    <mask id="in-mask"><rect width="400" height="30"/></mask>
    <clipPath id="in-clip"><rect width="400" height="30"/></clipPath>
    <marker id="in-marker"><rect width="400" height="30"/></marker>
  </defs>
  <rect x="70" y="5" width="60" height="10" fill="blue"/>
</svg>

<svg aria-label="Nested clipping" width="300" height="75" viewBox="0 0 300 75">
  <svg x="20" y="15" width="100" height="45" viewBox="0 0 100 45" aria-label="Nested viewport">
    <rect x="70" y="5" width="60" height="10" fill="blue"/>
  </svg>
</svg>

<svg aria-label="Clipped border" width="100" height="75" viewBox="0 0 100 75">
  <rect x="2" y="2" width="96" height="60" fill="none" stroke="blue" stroke-width="12"/>
</svg>

<svg aria-label="Shapes with no text" width="100" height="75" viewBox="0 0 100 75" style="font-size: 0">
  <rect x="10" y="10" width="20" height="20" fill="blue"/>
</svg>
