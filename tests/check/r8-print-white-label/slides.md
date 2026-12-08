---
theme: ../../../theme
title: r8-print-white-label
---

# A failure label

<div class="pw-row">
  <span class="pw-ok">request done</span>
  <span class="pw-bad">Keep Alive timeout</span>
</div>

<div class="pw-row">
  <span style="color: oklch(100% 0 0); background: #333">dropped in OKLCH</span>
  <span style="color: color(srgb 1 1 1); background: #333">dropped in color(srgb)</span>
  <span style="opacity: 0.1"><span style="color: #000">dark text, faded parent</span></span>
</div>

<span class="pw-hidden">a label for screen readers</span>

<div class="pw-key"><i class="pw-ok-key" /> passed <i class="pw-bad-key" /> failed</div>

<style>
.pw-row { display: flex; gap: 1rem; margin-top: 1rem; }
.pw-ok { background: #e6f0e0; padding: 0.4rem 0.8rem; }
.pw-bad { background: #b02a1a; color: #fff; padding: 0.4rem 0.8rem; }
.pw-key { margin-top: 1rem; display: flex; gap: 0.5rem; align-items: center; }
.pw-key i { display: inline-block; width: 1rem; height: 1rem; }
.pw-ok-key { background: #3f6b2a; }
.pw-bad-key { background: #b02a1a; }
.pw-hidden { position: absolute; width: 1px; height: 1px; clip-path: inset(50%); white-space: nowrap; color: #fff; }
</style>
