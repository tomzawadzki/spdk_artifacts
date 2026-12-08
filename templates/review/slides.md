---
theme: ../../theme
title: "#NNNN: TITLE"
---

<div class="cover">
  <p class="big"><a href="https://github.com/spdk/spdk/issues/NNNN">#NNNN</a></p>
  <h1>TITLE</h1>
  <p class="lede">Gerrit <a href="https://review.spdk.io/c/spdk/spdk/+/NNNNN">NNNNN</a> to <a href="https://review.spdk.io/c/spdk/spdk/+/NNNNN">NNNNN</a></p>
</div>

<p class="src">Patch set N, on SPDK master <a href="https://github.com/spdk/spdk/commit/SHA"><code>SHA</code></a>.</p>

---

# The failure, as a claim: what hangs, for how long

Failed job reported in [#NNNN](https://github.com/spdk/spdk/issues/NNNN), run [NNNNNNNNNNN](https://github.com/spdk/spdk-ci/actions/runs/NNNNNNNNNNN):

| Time | What |
|---|---|
| hh:mm:ss.s | the first line from the log that matters |
| hh:mm:ss.s | `the log text, copied` |

One or two sentences on what the log shows, with the clock the times come from and its resolution.

<p class="src">The job and the test script.</p>

---

# What the test does, in one line

The one fact about the test that the failure depends on.

1. The setup, with the numbers that matter.
2. The load.
3. The loop that fails.

<p class="src"><code>test/path/to/the_test.sh</code></p>

---

# Normal behaviour, as a claim

<Mechanism mode="normal" />

- What the figure shows, in at most two or three bullets.

<p class="src">The code the figure is drawn from: <code>function()</code> in <code>lib/path/file.c</code>.</p>

---

# The mode that fails, as a claim

<Mechanism mode="mode" />

- What changes from the slide before. The figure stays where it was.

<p class="src">Where the mode is set, and the code that runs in it.</p>

---

# Failure: how it fails

<Mechanism mode="fails" />

- What keeps it from returning, and what waits behind it.
- What the log or trace does not show.

<p class="src">The log or trace that shows it.</p>

---

# Fix: what the series changes

<Mechanism mode="fixed" />

- What the fix does, and why that is enough.

<p class="src">The patch that changes it: <a href="https://review.spdk.io/c/spdk/spdk/+/NNNNN">NNNNN</a>.</p>

---

# The evidence, as a claim with its numbers

| Runs | Without the series | With the series |
|---|---|---|
| job A | the result | <span class="ok">the result</span> |
| job B | the result | <span class="ok">the result</span> |

What the numbers show, and what they do not. Label a cause you have not
tested as a guess, and say what would test it.

<p class="src">CI runs <a href="https://github.com/spdk/spdk-ci/actions/runs/NNNNNNNNNNN">NNNNNNNNNNN</a> on patch set N.</p>

---

<CommitHead change="NNNNN" ps="N" :pos="1" :total="1" subject="lib/component: the subject of the commit" stat="lib/component/file.c, N lines added" fix />

# What this patch does, as a claim

<div class="cols">
<div>

- Why the patch is needed.
- What it does, in the words of the code.

</div>
<div>

```c
/* 12 to 15 lines at most, copied from the patch */
...
```

</div>
</div>

<p class="src"><code>Fixes: <a href="https://github.com/spdk/spdk/issues/NNNN">#NNNN</a></code></p>
