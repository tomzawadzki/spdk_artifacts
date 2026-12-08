---
theme: ../../theme
title: TITLE
info: |
  One paragraph: what the talk is about and who it is for.
defaults:
  class: middle
---

<div class="cover">
  <p class="big">NAME</p>
  <h1>TITLE</h1>
  <p class="lede">One line: what the audience will see.</p>
</div>

<!--
What to say on the cover, in whole sentences: what the talk covers and
for whom.

Sources: the documents and code the talk is based on.
-->

---
part: 1
clicks: 2
---

# One read

<p class="kicker">The caller's callback runs only after the drive has completed the read.</p>

<SeqDiagram label="One read. The caller calls the library, which sends a command to the target. The target library submits it to the drive. When the drive completes it, the target sends the data back, and the initiator library calls the caller's callback." :pitch="40" :height="390" :groups="[
  { title: 'Initiator application', actors: [{ name: 'caller', sub: 'application' }, { name: 'library', sub: 'initiator', accent: true }] },
  { title: 'Target application', actors: [{ name: 'library', sub: 'target', accent: true }, { name: 'drive', sub: 'storage' }] }
]" :rows="[
  { f: 0, t: 1, l: '`read()`', at: 1 },
  { f: 1, t: 2, k: 'msg', l: 'read command', at: 1 },
  { f: 2, t: 3, l: 'submits', at: 1 },
  { f: 3, t: 2, k: 'later', l: 'completes', at: 2 },
  { f: 2, t: 1, k: 'msg', l: 'data and completion', at: 2 },
  { f: 1, t: 0, k: 'later', l: '`done()`', at: 2 }
]" :legend="[
  { kind: 'call', text: 'call', x: 0 },
  { kind: 'msg', text: 'message between the applications', x: 90 },
  { kind: 'later', text: 'runs later', x: 450 }
]" />

<!--
A read never returns its data from the call. Follow one from the caller
to the drive and back.

[click]

1. to 3. The caller's read becomes a command, and the target library
   submits it to the drive. Then every thread goes on with other work.

[click]

4. to 6. The drive completes the read. Only that makes the target send
   the data, and only the data makes the library call done().

Sources: the files and functions this slide is based on.
-->

---
part: 1
---

# After this talk

<p class="kicker">What the audience will be able to explain, do or decide, in plain words.</p>

<!--
What the audience gets, or in a decision session the main decision, in
whole sentences.

Sources: the brief.
-->

---
part: 3
---

# To take away

<p class="kicker">The sentence the audience keeps.</p>

- An ask that is still open, and who can answer it.

<!--
The sentence, then each open ask, in whole sentences. This slide stays up
during the questions.

Sources: the brief.
-->
