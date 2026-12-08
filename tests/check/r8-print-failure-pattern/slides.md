---
theme: ../../../theme
title: r8-print-failure-pattern
---

# A failure label

<div class="pf-row">
  <span class="pf-ok">request done</span>
  <span v-click="1" class="pf-bad">Keep Alive timeout</span>
</div>

<div class="pf-key">
  <svg viewBox="0 0 16 16" style="width: 16px; height: 16px" role="img" aria-label="open circle"><circle cx="8" cy="8" r="6" fill="none" stroke="#212529" stroke-width="2" /></svg> passed
  <svg viewBox="0 0 16 16" style="width: 16px; height: 16px" role="img" aria-label="filled circle"><circle cx="8" cy="8" r="6" fill="#212529" /></svg> failed
</div>

<style>
.pf-row { display: flex; gap: 1rem; margin-top: 1rem; }
.pf-ok { border: 1px solid #6c757d; padding: 0.4rem 0.8rem; }
.pf-bad { background: #f8d7d3; border: 3px solid #212529; color: #212529; font-weight: 700; padding: 0.4rem 0.8rem; }
@media screen { .slidev-vclick-current { outline: 3px solid #1d5fa8; outline-offset: 3px; } }
.pf-key { margin-top: 1rem; display: flex; gap: 0.5rem; align-items: center; }
</style>
