---
theme: ../../../theme
title: "Why isn't my change merged yet?"
author: Tomasz Zawadzki, Nutanix
stages:
  header: { name: Stage, med: median, p90: slowest 10% }
  days: 90
  rows:
    - { id: ci, name: CI, med: 2.5, p90: 10.3, medL: 2.5 h, p90L: 10.3 h }
    - { id: review, name: 'Review: first response', med: 60.9, p90: 795.9, medL: 2.5 days, p90L: 33 days }
    - id: plus2
      name: 'Review: first +2'
      med: 0
      p90: 648.8
      medL: '0'
      p90L: 27 days
      note: ['over all changes; 924 first', 'responses were a +2']
    - { id: second, name: Second +2, med: 49.3, p90: 483.2, medL: 2.1 days, p90L: 20 days }
    - { id: merge, name: Submit, med: 15.0, p90: 188.1, medL: 15 h, p90L: 7.8 days }
  total: { name: Total, med: 328.9, p90: 2083.6, medL: 13.7 days, p90L: 87 days }
defaults:
  class: middle
---

<Cover />

---
part: 1
figure:
  total: 1743
  ticks: [0, 500, 1000, 1500]
  yLabel: Changes merged
  xLabel: Merged within, from the first upload
  half: median at 15.5 days
  bars:
    - { label: 1 day, n: 70 }
    - { label: 1 week, n: 526 }
    - { label: 1 month, n: 1163 }
    - { label: 3 months, n: 1548 }
    - { label: 6 months, n: 1658 }
    - { label: 1 year, n: 1722 }
---

# From push to merge

<ShareColumns v-bind="$frontmatter.figure" />

<p class="src">1,743 changes merged from October 2025 to November 2026.</p>

---
part: 1
---

# Five stages after push

<p class="kicker">CI answers in hours. Review takes days. The slowest 10% of changes take weeks.</p>

<StageWaterfall />

- Over half of the first responses were a +2, so the first +2 median is 0.

---
part: 1
figure:
  header: { name: State, med: median, p90: slowest 10%, share: share of the time }
  days: 45
  rows:
    - { name: CI pending, next: CI, med: 0.60, p90: 3.18, share: 4.0 }
    - { name: CI failed, next: the owner, med: 0.21, p90: 18.76, share: 29.6, key: true }
    - { name: Changes requested, next: the owner, med: 0, p90: 2.98, share: 4.1 }
    - { name: Needs review / Needs +2, next: reviewers, med: 4.22, p90: 43.22, share: 39.6, key: true }
    - { name: Needs 2nd +2, next: another reviewer, med: 1.40, p90: 16.54, share: 16.4 }
    - { name: Ready to submit, next: a maintainer, med: 0.39, p90: 4.72, share: 6.4 }
---

# Whose turn is it?

<p class="kicker">Waiting for a review and a failed CI vote hold 69% of the time from ready to merge.</p>

<StatusSteps v-bind="$frontmatter.figure" />

<p class="src">The status plugin's states, replayed on 1,735 changes merged from October 2025 to November 2026. Work in progress is left out.</p>

---
part: 1
---

# The status plugin: state and Next

<p class="kicker">The change page names the state of the change and who acts next.</p>

<div class="fig-pics" data-figure>
<img class="fig-img" src="/shots/status-r2-ci-failed.png" width="505" height="167">
<p class="fig-cap"><a href="https://review.spdk.io/c/spdk/spdk/+/29894">29894</a>: a CI run failed. It is the owner's turn.</p>
<img class="fig-img" src="/shots/status-r2-needs-review.png" width="522" height="167">
<p class="fig-cap"><a href="https://review.spdk.io/c/spdk/spdk/+/29602">29602</a>: CI passed and nobody has reviewed it. Next names its two reviewers.</p>
</div>

<p class="src">Open changes of review.spdk.io as of 7 December 2026, on a test Gerrit 3.14.5 with the status plugin.</p>

---
part: 1
---

# The status plugin: two harder states

<p class="kicker">An outdated change, and a change blocked by an earlier patch.</p>

<div class="fig-pics" data-figure>
<img class="fig-img" src="/shots/status-r2-outdated.png" width="536" height="167">
<p class="fig-cap"><a href="https://review.spdk.io/c/spdk/spdk/+/28934">28934</a>: the -1 is the outdated warning. The owner rebases, and has nothing to fix.</p>
<img class="fig-img" src="/shots/status-r2-blocked.png" width="562" height="167">
<p class="fig-cap"><a href="https://review.spdk.io/c/spdk/spdk/+/26266">26266</a>: two +2s, and blocked by <a href="https://review.spdk.io/c/spdk/spdk/+/29583">29583</a> below it, which waits for its reviewer.</p>
</div>

<p class="src">Open changes of review.spdk.io as of 7 December 2026, on a test Gerrit 3.14.5 with the status plugin.</p>

---
part: 1
figure:
  header: { name: Next, n: open changes }
  rows:
    - { label: Owner to rebase onto master, n: 313, note: '185 merge conflict, 128 outdated -1' }
    - { label: Reviewers to review, n: 148, note: 116 have no reviewer }
    - { label: Owner to fix CI, n: 57 }
    - { label: Another reviewer to +2, n: 17 }
    - { label: Blocked by an earlier change, n: 13 }
    - { label: A maintainer to +2, n: 10 }
    - { label: Owner to address the review, n: 4 }
    - { label: CI to vote, n: 3 }
    - { label: A maintainer to submit, n: 2 }
---

# Whose turn it is today

<p class="kicker">313 of the 567 open changes wait for their owner to rebase.</p>

<BarRows v-bind="$frontmatter.figure" />

<p class="src">The open changes of spdk/spdk master on review.spdk.io, 7 December 2026, by the Next of the status plugin. Work in progress is left out.</p>

---
part: 2
---

# CI: the first vote

<StageWaterfall focus="ci" />

<div class="gcm-below gcm-nokicker">

</div>

---
part: 2
figure:
  bracket: { groups: 2, label: passed with no code change }
  groups:
    - name: Reported as a false positive, the rerun passed
      n: 536
      mark: open
    - name: 'Suspected: passed with no code change'
      n: 419
      detail: 46 on a rerun, 373 after a rebase with no code change in the series
      mark: hatch
    - name: Passed after a code change
      n: 2548
      detail: 1,479 in the change itself, 1,069 in a change below it
      mark: solid
---

# CI: what follows a -1

<p class="kicker">27% of CI -1 passed later with no code change.</p>

<StackBar v-bind="$frontmatter.figure" />

<p class="src">3,503 CI -1 on the current patch set, on 983 of the 1,743 changes merged from October 2025 to November 2026.</p>

---
part: 2
figure:
  caption: All the run page says about the failure
  steps:
    - title: The vote on Gerrit
      lines: [ '"Build failed", and a link to the run' ]
    - title: The run on GitHub
      lines: [ '31 jobs, one failed' ]
    - title: The log of that job
      lines: [ '9.2 million lines,', '9.1 million of them one repeated error' ]
    - title: The failed test
      lines: [ 'nvmf_delete_subsystem,', 'named in the last 300 lines of that log' ]
---

# Why did CI vote -1?

<p class="kicker">The -1 links a GitHub run. The name of the failed test is in a job log of 9.2 million lines.</p>

<StepsShot v-bind="$frontmatter.figure">
<img src="/shots/ci-run-annotation.png" width="400" height="180">
</StepsShot>

<p class="src"><a href="https://review.spdk.io/c/spdk/spdk/+/29258/22">Change 29258, patch set 22</a> and <a href="https://github.com/spdk/spdk-ci/actions/runs/46878091931/attempts/1">its CI run</a>, read on 6 December 2026.</p>

---
part: 2
---

# The checks plugin: the Checks tab

<p class="kicker">Gerrit's Checks tab, next to Files and Comments, lists the CI jobs of the patch set.</p>

<img class="fig-img" src="/shots/checks-tab.png" width="883" height="322">

<p class="src">A test Gerrit 3.14.5 with the checks plugin, and <a href="https://review.spdk.io/c/spdk/spdk/+/29258/22">change 29258, patch set 22</a> with the results of its CI run.</p>

---
part: 2
---

# The checks plugin: a failed job

<p class="kicker">The failed job names the test and the line that reported it, and links its step of the job log.</p>

<img class="fig-img" src="/shots/checks-failed-job.png" width="814" height="188">

<p class="src">The same test Gerrit, <a href="https://review.spdk.io/c/spdk/spdk/+/29258/22">change 29258, patch set 22</a>, and the results of its CI run.</p>

---
part: 2
---

# The checks plugin: report and rerun

<p class="kicker">For a flaky test, the dialog posts today's <code>false positive: &lt;issue&gt;</code> comment.</p>

<img class="fig-img" src="/shots/checks-rerun-dialog.png" width="883" height="337">

<p class="src">The same test Gerrit, <a href="https://review.spdk.io/c/spdk/spdk/+/29258/22">change 29258, patch set 22</a>. Issue 3865 was chosen by hand for the picture.</p>

---
part: 3
---

# The elephant in the room

<img class="fig-pic" src="/elephant/elephant-06.png" width="610" height="400">

---
part: 3
figure:
  steps:
    - { name: CI, what: runs the tests }
    - name: LLM check
      what: reads the change with the code around it
      tag: the project runs none today
    - { name: Review, what: a reviewer gives the first +2 }
    - { name: Second +2, what: another reviewer gives a +2 }
    - { name: Submit, what: a maintainer merges it }
---

# The missing check

<p class="kicker"></p>

<BoxFlow v-bind="$frontmatter.figure" />

- It points out gaps the author can fix before a person reads the change.
- It surfaces the design decisions the review has to make.
- It validates, as CI does. Its answers vary, and it replaces no review.

---
part: 3
figure:
  boxes:
    - title: Pin
      sub: in a repository
      lines:
        - the prompts
        - the model name
        - the tool version
        - the worker image
        - 'network: the model API only'
    - title: Record
      sub: for each run
      lines:
        - the commit reviewed
        - the hash of the prompts
        - the files it read
        - the answer to each finding
    - title: Post
      sub: on the change
      lines:
        - as check results
        - on the lines of the diff
        - with a vote, as CI does
  people:
    - title: Answer
      sub: per finding
      text: The author or a reviewer dismisses or accepts each finding.
    - title: Decide
      sub: per change
      text: The check surfaces the design decisions of the change, and the review settles them.
---

# An LLM review we can repeat

<p class="kicker">Pin what goes into a review, record what each run read, and post findings with a vote, as CI does.</p>

<RepeatableReview v-bind="$frontmatter.figure" />

<p class="src"><a href="https://github.com/sashiko-dev/sashiko">Sashiko</a>, the LLM review of Linux kernel patches, pins its prompts and records what each review read.</p>

---
part: 3
---

# Findings on the diff

<p class="kicker">A finding is a check result. It shows on its line of the diff, and it is not a comment.</p>

<div data-figure class="fig-shot">
<img src="/shots/llm-inline.png" width="823" height="231">
<p class="fig-cap">In this picture the finding is still a comment. A check result shows under the same line.</p>
</div>

- The findings are in Checks, next to the CI jobs.
- Comments stay for people.

<p class="src"><a href="https://review.spdk.io/c/spdk/spdk/+/23622">Change 23622</a>, lib/nvme/nvme_ns.c, on a test Gerrit.</p>

---
part: 3
figure:
  cols:
    - { title: Our own check, own: true }
    - { title: A hosted bot, sub: 'CodeRabbit, others...' }
  rows:
    - { head: Builds it, cells: [ we do, the vendor ] }
    - { head: Runs it, cells: [ 'open: who?', the vendor ], open: [ 1 ] }
    - head: Pays
      cells:
        - 'open: who? Model use, per run'
        - 'CodeRabbit: free for open source.'
      open: [ 1 ]
    - head: Feasibility
      cells:
        - '???'
        - 'CodeRabbit: no Gerrit support listed'
---

# Who builds it, runs it, pays for it

<p class="kicker">A ready-made tool could be a first step.</p>

<CompareCols v-bind="$frontmatter.figure" />

<p class="src">The documentation and pricing pages of <a href="https://docs.coderabbit.ai/platforms/overview">CodeRabbit</a> and <a href="https://github.com/sashiko-dev/sashiko">Sashiko</a>.</p>

---
part: 4
figure:
  title: the first action
  kinds:
    - { name: '+2', n: 924, mark: solid }
    - { name: '-1', n: 356, mark: hatch }
    - { name: '+1', n: 270, mark: tint }
    - { name: comment only, n: 192, mark: dashed }
---

# Review: the first response

<p class="kicker">The first response took a median of 2.5 ready days. A tenth waited 33 days or more.</p>

<StageWaterfall focus="review" />

<div class="gcm-below">

<Donut v-bind="$frontmatter.figure" />

</div>

<p class="src">Time ready for review from the first CI vote to the first vote or comment of another person.</p>

---
part: 4
---

# Review: the first +2

<p class="kicker">Over half of first responses were a +2. A tenth of all waited 27 ready days or more.</p>

<StageWaterfall focus="plus2" />

<div class="gcm-below">

</div>

---
part: 4
figure:
  title: open changes wait for a first review
  parts:
    - { n: 32, label: have a reviewer }
    - { n: 116, label: have no reviewer, key: true }
---

# Who should look at it

<p class="kicker">116 of the 148 open changes that wait for a first review have no reviewer.</p>

<SplitBar v-bind="$frontmatter.figure" />

- The guide says: "Developers do not need to add specific reviewers to patches."

<p class="src">The open changes of spdk/spdk master on review.spdk.io, 7 December 2026. The contribution guide on spdk.io.</p>

---
part: 4
---

# Reviewer suggestions from MAINTAINERS

<p class="kicker">The reply dialog lists the maintainers of the touched files, and who can +2. Click +, then Send.</p>

<img class="fig-img" src="/shots/reviewers-reply-dialog.png" width="584" height="300">

- Suggest only, or add the maintainers when a change is ready?

<p class="src">A test Gerrit 3.14.5 with the maintainers plugin, and <a href="https://review.spdk.io/c/spdk/spdk/+/29910">change 29910</a> of review.spdk.io.</p>

---
part: 4
---

# Reviewer suggestions: many components

<p class="kicker">A change in six sections of MAINTAINERS gets one row per person, six rows at most.</p>

<img class="fig-img" src="/shots/reviewers-many.png" width="744" height="356">

<p class="src">The same test Gerrit, with <a href="https://review.spdk.io/c/spdk/spdk/+/27710">change 27710</a> of review.spdk.io.</p>

---
part: 5
---

# Second +2: after the first

<p class="kicker">The second +2 came a median of 2.1 days after the first. A tenth waited 20 days or more.</p>

<StageWaterfall focus="second" />

<div class="gcm-below">

</div>

---
part: 5
---

# What the reviewer reads

<p class="kicker">A reviewer sees the diff, not which of its lines the tests ran.</p>

<div data-figure class="fig-shot">
<img src="/shots/coverage-plain.png" width="740" height="288">
</div>

<p class="src"><a href="https://review.spdk.io/c/spdk/spdk/+/29258/22">Change 29258, patch set 22</a>, lib/nvmf/tcp.c, on a test Gerrit 3.14.5.</p>

---
part: 5
---

# The coverage plugin

<p class="kicker">The line numbers of the diff show which lines the functional tests ran.</p>

<div data-figure class="fig-shot">
<img src="/shots/coverage-lines.png" width="740" height="288">
<p class="fig-cap">Lines 748 and 749 never ran in the functional tests.</p>
</div>

- CI already builds with coverage. The plugin only uploads it.

<p class="src">A test Gerrit 3.14.5 with the coverage plugin, and the functional coverage of <a href="https://github.com/spdk/spdk-ci/actions/runs/46878091931/attempts/2">the CI run</a> of <a href="https://review.spdk.io/c/spdk/spdk/+/29258/22">change 29258, patch set 22</a>.</p>

---
part: 5
figure:
  steps:
    - title: A change
      lines: [a proposal to amend the contract]
    - title: Code review
      key: true
      lines: [shares knowledge, surfaces the decisions to make]
    - title: The code
      heavy: true
      lines: ['the contract we agreed on:', 'how SPDK works, how it represents a spec or a technology']
  outside:
    lead: 'From outside the code and the spec:'
    items: [use cases, discussions, bugs, issues]
---

# What a code review is

<p class="kicker">The code is the contract we agreed on. A review is how we agree to change it.</p>

<ReviewContract v-bind="$frontmatter.figure" />

---
part: 5
figure:
  groups:
    - { title: In git, items: [the code, the tests, the commit message], border: heavy }
    - { title: On Gerrit, items: [comments, CI results, the series], border: plain }
    - { title: Elsewhere, items: [the issue, Slack, the community call], border: out }
---

# What the submitter brings

<p class="kicker">Should a change come with more artifacts than the code and the commit message?</p>

<BoxRow v-bind="$frontmatter.figure" />

- What about the design? Should it always cover docs?

---
part: 5
---

# Submit: from second +2 to merge

<p class="kicker">A change was submitted a median of 15 hours after the second +2, a tenth 7.8 days or more.</p>

<StageWaterfall focus="merge" />

<div class="gcm-below">

</div>

---
part: 5
---

# What is ready to submit?

<p class="kicker">A search for <code>is:submittable</code> lists 20 open changes. Gerrit refuses to submit 13 of them.</p>

<img class="fig-img" src="/shots/stacks-r2-before-search.png" width="883" height="342">

<p class="src">The first 7 of the 20 rows. The open changes of review.spdk.io on 6 December 2026, replayed on a test Gerrit 3.14.5.</p>

---
part: 5
---

# A series that looks ready

<p class="kicker">Six changes carry Gerrit's check mark. Each sits above a change that nobody has reviewed.</p>

<div class="fig-pics" data-figure>
<img class="fig-img" src="/shots/stacks-r2-before-together.png" width="496" height="305">
<div>
<p class="fig-cap">"Submitted together" of <a href="https://review.spdk.io/c/spdk/spdk/+/26271">26271</a>, the top row.</p>
<p class="fig-cap fig-gap">Rows without a mark have no review: <a href="https://review.spdk.io/c/spdk/spdk/+/26267">26267</a>, the fourth, and <a href="https://review.spdk.io/c/spdk/spdk/+/29583">29583</a>, the last.</p>
</div>
</div>

<p class="src">The bdev QoS series of review.spdk.io on 6 December 2026, replayed on the same test Gerrit.</p>

---
part: 5
---

# The stacks plugin: the search

<p class="kicker"><code>is:submittable</code> now lists 3, one with a conflict. The plugin's own search lists 2.</p>

<img class="fig-img" src="/shots/stacks-r2-after-search.png" width="831" height="360">

<p class="src">The same open changes on the same test Gerrit, with the stacks plugin and its condition as a submit requirement.</p>

---
part: 5
---

# The stacks plugin: the series

<p class="kicker">No change of the series is marked, and the requirement names the change it waits for.</p>

<div class="fig-pics" data-figure>
<img class="fig-img" src="/shots/stacks-r2-after-together.png" width="496" height="305">
<div>
<p class="fig-cap">The same list of <a href="https://review.spdk.io/c/spdk/spdk/+/26271">26271</a>, without a check mark.</p>
<p class="fig-cap fig-gap">Its new requirement says: "Change 26267 below it is not ready".</p>
</div>
</div>

<p class="src">The bdev QoS series of review.spdk.io on 6 December 2026, on the same test Gerrit with the stacks plugin.</p>

---
part: 6
---

# Questions for the meetup

- Which plugin would be useful: status, checks, reviewer suggestions, coverage or stacks?
- An LLM check with a vote: who owns it?
- Reviewer suggestions: suggest only, automatic assignment?
- Additional artifacts on all the changes?
- What is your experience in helping others with their changes, or on your own?
