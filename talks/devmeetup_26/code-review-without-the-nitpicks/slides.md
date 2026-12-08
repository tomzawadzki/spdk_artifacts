---
theme: ../../../theme
title: Code review without the nitpicks
author: Tomasz Zawadzki, Nutanix
defaults:
  class: middle
---

<Cover sub="Validate your way out of review" />

---
part: 1
clicks: 6
funnel:
  rows: 33
  greenRows: [ 15, 16, 17 ]
  addedGreen: [ 31, 33, 35 ]
  addedPass: [ 11, 27, 37, 49, 57 ]
  layers:
    - { x: 200, label: [ lint ], rows: [ 0, 2, 4, 25, 30, 32 ] }
    - {
        x: 330,
        label: [ build ],
        rows: [ 0, 1, 2, 3, 4, 5, 6, 27, 28, 30, 31, 32 ]
      }
    - {
        x: 460,
        label: [ static, analysis ],
        rows: [ 2, 3, 4, 5, 6, 7, 9, 10, 24, 26, 27, 28, 29, 30 ]
      }
    - {
        x: 590,
        label: [ unit, tests ],
        rows: [ 5, 6, 7, 8, 9, 10, 11, 12, 16, 22, 23, 24, 25, 26, 29 ],
        narrow: [ 16 ]
      }
    - {
        x: 720,
        label: [ functional, tests ],
        rows: [ 8, 9, 10, 11, 12, 13, 14, 18, 20, 21, 22, 23, 24, 25, 26 ]
      }
  size:
    {
      width: 884,
      height: 380,
      left: 40,
      right: 844,
      top: 14,
      gap: 4.75,
      bar: 16
    }
---

# Validation stages

<p class="kicker">Every stage narrows down the possible changes that make it through.</p>

<ValidationFunnel v-bind="$frontmatter.funnel" />

---
part: 1
goal:
  - { n: 1, text: "Write a good pattern down once, in a form a tool checks." }
  - { n: 2, text: "Every change gets the same check, whoever or whatever wrote it." }
  - { n: 3, text: "A clearly bad pattern fails in CI, before a reviewer reads it." }
---

# The end goal

<p class="kicker">A repeatable, deterministic way to spread good patterns and reject bad ones.</p>

<Cards :items="$frontmatter.goal" />

---
part: 2
today:
  - title: Static
    rows:
      - [ Lint, "`check_format.sh`, 24 checks, many of them `git grep`." ]
      - [ Build, "GCC and clang, `-Wall -Wextra`, with `-Werror`." ]
      - [ Static analysis, "`scan-build`, one file at a time" ]
      - [ ABI check, abidiff against spdk-abi. ]
  - title: Runtime
    rows:
      - [ Unit tests, "CUnit, with GCC, with clang and under valgrind." ]
      - [ Functional tests, "jobs by component and configuration, most with ASan and UBSan." ]
      - [ Fuzzing, "One short libFuzzer job, for NVMe-oF and vfio-user." ]
---

# State today

<p class="kicker">SPDK CI has seven kinds of check, static and at run time.</p>

<Cards :items="$frontmatter.today" :cols="2" />

---
part: 2
clicks: 6
---

# Quiz: what runs on your change?

<p class="kicker">Each answer takes a CI config, a script and a makefile to find.</p>

<ul class="quiz">
  <li>Does the fuzz job run ASan? <span v-click="1">No, UBSan only.</span></li>
  <li>Does any test run on a release build? <span v-click="2">No. Release builds run no tests.</span></li>
  <li>Does <code>scan-build</code> follow a call into another file? <span v-click="3">No, one file in scope.</span></li>
  <li>Does any job run TSan? <span v-click="4">No. Nothing builds with <code>--enable-tsan</code>.</span></li>
  <li>Does LSan see a leaked hugepage buffer? <span v-click="5">No, malloc memory only.</span></li>
</ul>

<p v-click="6"><strong>Don't assume a check runs. If you suspect a gap, add the check.</strong></p>

---
part: 2
judge:
  from:
    head: Evaluate for each tool
    items: [ usefulness of the findings, false reports, maintenance ]
  to:
    head: Feedback can be either
    items:
      - { name: blocking, note: Verified -1 }
      - { name: advisory, note: "a report, no vote", out: true }
---

# What can we do better

<p class="kicker">A blocking check must be quiet, cheap to keep up, and fixable by the submitter.</p>

<JudgeFlow v-bind="$frontmatter.judge" />

<p class="src">On the next slides, code marked "master" is <a href="https://github.com/spdk/spdk/commit/5e718baec525c8da03c4469cf1d55464fc580927">spdk master at 5e718baec5</a>. Code marked "local experiment" is not upstream.</p>

---
part: 3
clicks: 2
---

# Compiler flags

<p class="kicker"><span class="k-step" :class="{ 'k-on': $clicks === 1 }">Most of these flags need no fixes on master.</span> <span class="k-step" :class="{ 'k-on': $clicks === 2 }"><code>-Walloc-zero</code> needed two.</span></p>

<div class="tool">

<p class="cap"><span class="src-local">local experiment</span> <code>mk/spdk.common.mk</code></p>

<div class="an" style="--code: 73%">

```make {none|3,5,7,13|9}
ifeq ($(CC_TYPE),gcc)
...
C_WARNINGS = -Wduplicated-cond -Winit-self
...
C_WARNINGS += -Wuse-after-free=3 -Wformat-overflow=2 -Wshift-overflow=2
...
C_WARNINGS += -Wflex-array-member-not-at-end -Wtrampolines -Wbidi-chars=any
...
C_WARNINGS += -Walloc-zero
endif
ifeq ($(CC_TYPE),clang)
...
C_WARNINGS = -Wcomma -Wloop-analysis -Wunreachable-code
endif
...
CFLAGS += $(C_WARNINGS)
```

<div class="an-notes">
<div class="an-n" style="--at: 3" v-click="1">

0 reports on master

</div>
<div class="an-n" style="--at: 5" v-click="1">

0 reports on master

</div>
<div class="an-n" style="--at: 7" v-click="1">

0 reports on master

</div>
<div class="an-n an-fix" style="--at: 9" v-click="2">

2 reports, two fixes

</div>
<div class="an-n" style="--at: 13" v-click="1">

0 reports on master

</div>
</div>
</div>

</div>

<p class="src">GCC 16.2.1 and clang 23.1.6</p>

---
part: 4
---

# Analyzers: GCC's taint checks

<p class="kicker">Mark the function that reads a peer's bytes.</p>

<div class="tool">

<p class="cap"><span class="src-local">local experiment</span> <code>include/spdk_internal/assert.h</code>, the mark</p>

```c {2}
#ifdef SPDK_GCC_ANALYZER
#define SPDK_TAINTED_ARGS __attribute__((tainted_args))
#else
#define SPDK_TAINTED_ARGS
#endif
```

<p class="cap"><span class="src-local">local experiment</span> the three flags the example needs</p>

<div class="an" style="--code: 46%">

```text
gcc ... -fanalyzer
        -fanalyzer-call-summaries
        -fanalyzer-checker=taint
```

<div class="an-notes">
<div class="an-n" style="--at: 1">

GCC's static analyzer.

</div>
<div class="an-n" style="--at: 2">

Without it GCC prints no report here.

</div>
<div class="an-n" style="--at: 3">

Only the taint checks: 5 s for the file, not 23 s.

</div>
</div>
</div>

</div>

<p class="src">GCC 16.2.1, on <code>lib/nvme/nvme_rdma.c</code></p>

---
part: 4
clicks: 2
---

# Taint checks: the bug

<p class="kicker"><span class="k-step" :class="{ 'k-on': $clicks === 0 }">RDMA indexes <code>rdma_reqs</code> with the <code>cid</code> the target sent, with no bounds check.</span> <span class="k-step" :class="{ 'k-on': $clicks >= 1 }">In this experiment, GCC reported it only once the lookup was a marked function of its own.</span></p>

<div class="tool">

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/nvme/nvme_rdma.c#L3257">master</a> <code>nvme_rdma_process_recv_completion()</code> in <code>nvme_rdma.c</code>, then the lookup as a function, a <span class="src-local">local experiment</span></p>

<div class="mm" style="--lines: 10">

````md magic-move
```c {none}
	rdma_req = &rqpair->rdma_reqs[rdma_rsp->cpl.cid];
	rdma_req->completion_flags |= NVME_RDMA_RECV_COMPLETED;
	rdma_req->cpl = rdma_rsp->cpl;
```
```c {1,5}
SPDK_TAINTED_ARGS
static inline struct spdk_nvme_rdma_req *
nvme_rdma_rsp_get_req(struct nvme_rdma_qpair *rqpair, struct spdk_nvme_rdma_rsp *rdma_rsp)
{
	struct spdk_nvme_rdma_req *rdma_req = &rqpair->rdma_reqs[rdma_rsp->cpl.cid];

	return rdma_req->req != NULL ? rdma_req : NULL;
}
...
	rdma_req = nvme_rdma_rsp_get_req(rqpair, rdma_rsp);
```
````

<p class="mm-note" style="--at: 3" :class="{ 'mm-off': $clicks > 0 }">With the mark on this whole function, GCC prints no taint report. It reports the index only after the lookup moves into a marked function of its own, the next step.</p>

</div>

<div class="diag" v-click="2">

```text
lib/nvme/nvme_rdma.c:3238:24: warning: use of attacker-controlled value '(long unsigned int)*rdma_rsp.cpl.cid * 480' as offset without upper-bounds checking [CWE-823] [-Wanalyzer-tainted-offset]
```

</div>

- **Why an analyzer.** The tests run against SPDK's own target, which sends back the `cid` it got.

</div>

<p class="src">TCP has such a function, with the check: <code>get_nvme_active_req_by_cid()</code> in <a href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/nvme/nvme_tcp.c#L1456"><code>lib/nvme/nvme_tcp.c</code></a> on master. GCC 16.2.1; 480 is the size of one request.</p>

---
part: 4
---

# Taint checks: the fix

<p class="kicker">A <code>cid</code> past the queue is rejected where the completion arrives, and on the error path, which reads the same array.</p>

<div class="tool">

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/nvme/nvme_rdma.c#L3257">master</a> <code>nvme_rdma_process_recv_completion()</code> in <code>nvme_rdma.c</code>, then on a click the fix, a <span class="src-local">local experiment</span></p>

<div class="mm" style="--lines: 15">

````md magic-move
```c {none}
	rdma_req = &rqpair->rdma_reqs[rdma_rsp->cpl.cid];
	rdma_req->completion_flags |= NVME_RDMA_RECV_COMPLETED;
	...
err_wc:
	...
	rdma_req = &rqpair->rdma_reqs[rdma_rsp->cpl.cid];
	if (rdma_req->transfer_cpl_cb) {
		nvme_rdma_finish_data_transfer(rdma_req, -ENXIO);
	}
```
```c {1-4,10,15}
	if (spdk_unlikely(rdma_rsp->cpl.cid >= rqpair->num_entries)) {
		NVME_RQPAIR_ERRLOG(rqpair, "Received a completion with invalid cid %u\n", rdma_rsp->cpl.cid);
		goto err_wc;
	}
	rdma_req = &rqpair->rdma_reqs[rdma_rsp->cpl.cid];
	rdma_req->completion_flags |= NVME_RDMA_RECV_COMPLETED;
	...
err_wc:
	...
	if (rdma_rsp->cpl.cid < rqpair->num_entries) {
		rdma_req = &rqpair->rdma_reqs[rdma_rsp->cpl.cid];
		if (rdma_req->transfer_cpl_cb) {
			nvme_rdma_finish_data_transfer(rdma_req, -ENXIO);
		}
	}
```
````

</div>

- A unit test sends `cid` 2 on a queue of 2 requests. It fails on master and passes with the fix. It covers the first bound only.

</div>

---
part: 4
---

# CodeChecker

<p class="kicker">It follows a call into another file. Against a baseline from master, it reports only what a change adds.</p>

<div class="tool">

<p class="cap"><code>test/common/autobuild_common.sh</code> in Gerrit <a href="https://review.spdk.io/c/spdk/spdk/+/29909/3">29909</a>, patch set 3</p>

```bash {4,10-11}
	CodeChecker check \
		--analyzers "${!analyzers[@]}" \
		--print-steps \
		--enable "severity:HIGH" \
		--disable "severity:LOW" \
		...
		--build "$MAKE $MAKEFLAGS" \
		--output "$output_dir/codechecker" \
		...
		--ctu \
		--ctu-ast-mode parse-on-demand || codechecker_es=$?
```

<p class="cap"><span class="src-local">local experiment</span> the run on the next slides: the default profile, a baseline from master, then only what is new</p>

```console
$ CodeChecker analyze cdb-base.json --analyzers clangsa ... --ctu --ctu-ast-mode parse-on-demand
$ CodeChecker parse --export baseline --output master.baseline def-ctu
$ CodeChecker cmd diff -b master.baseline -n fix2-ctu --new
```

</div>

<p class="src"><a href="https://review.spdk.io/c/spdk/spdk/+/29909/3">29909</a> at patch set 3; CodeChecker 6.29.3, clang 23.1.6</p>

---
part: 4
clicks: 4
---

# CodeChecker: the bug

<p class="kicker">The library calls the callback before it returns, and the callback can free the request.</p>

<div class="tool">

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/nvmf/nvmf_rpc.c#L714">master</a> <code>lib/nvmf/nvmf_rpc.c</code>, <code>rpc_nvmf_add_listener_paused()</code></p>

```c {1-2|none|none|5|1-2,5}{at:1}
	spdk_nvmf_subsystem_add_listener_ext(subsystem, &ereq->trid, nvmf_rpc_add_listener_done,
					     ereq, &ereq->listener_opts);
	/* Listener now owns sock_impl via listener_opts; detach from req
	 * so the autogenerated free does not release it. */
	ereq->req.sock_impl = NULL;
```

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/nvmf/subsystem.c#L1841">master</a> <code>lib/nvmf/subsystem.c</code>, <code>_nvmf_subsystem_add_listener()</code></p>

```c {none|3|none|none|3}{at:1}
	if (!(subsystem->state == SPDK_NVMF_SUBSYSTEM_INACTIVE ||
	      subsystem->state == SPDK_NVMF_SUBSYSTEM_PAUSED)) {
		cb_fn(cb_arg, -EAGAIN);
```

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/nvmf/nvmf_rpc.c#L537">master</a> <code>lib/nvmf/nvmf_rpc.c</code>, <code>nvmf_rpc_add_listener_done()</code>, the callback</p>

```c {none|none|1,3|none|1,3}{at:1}
	if (spdk_nvmf_subsystem_resume(ereq->subsystem, nvmf_rpc_add_listener_resumed, ereq)) {
		...
		free_rpc_nvmf_subsystem_add_listener_ext(ereq);
```

- **For a user.** `nvmf_tgt` aborts when `nvmf_subsystem_add_listener` and `nvmf_delete_subsystem` arrive in one batch.
- **Why this tool.** No test deletes a subsystem while a listener is added, and `scan-build` sees one file.

</div>

---
part: 4
---

# CodeChecker: the report

<p class="kicker">CodeChecker prints the path it followed: 17 steps through two files.</p>

<div class="tool">
<div class="diag">

```text {1,4,9,14,16}
[MEDIUM] lib/nvmf/nvmf_rpc.c:718:22: Use of memory after it is released [unix.Malloc]
  ...
  Steps:
     1, nvmf_rpc.c:714:2: Calling 'spdk_nvmf_subsystem_add_listener_ext'
     2, subsystem.c:1928:1: Entered call from 'rpc_nvmf_add_listener_paused'
     3, subsystem.c:1934:2: Calling '_nvmf_subsystem_add_listener'
     4, subsystem.c:1826:1: Entered call from 'spdk_nvmf_subsystem_add_listener_ext'
     ...
     7, subsystem.c:1843:3: Calling 'nvmf_rpc_add_listener_done'
     8, nvmf_rpc.c:520:1: Entered call from '_nvmf_subsystem_add_listener'
     9, nvmf_rpc.c:538:7: Assuming field 'request' is null
    10, nvmf_rpc.c:542:3: Calling 'free_rpc_nvmf_subsystem_add_listener_ext'
    11, nvmf_rpc.c:499:1: Entered call from 'nvmf_rpc_add_listener_done'
    12, nvmf_rpc.c:504:2: Memory is released
    ...
    17, nvmf_rpc.c:718:22: Use of memory after it is released
```

</div>

- As submitted, [29909](https://review.spdk.io/c/spdk/spdk/+/29909/3) enables HIGH severity only, which hides this MEDIUM report. This run uses the default profile.

</div>

<p class="src"><code>CodeChecker parse --print-steps</code> on the cross-file run of master with 29907 to 29909 at patch set 3; CodeChecker 6.29.3, <code>clangsa</code>. The path before <code>lib/</code> is cut.</p>

---
part: 4
clicks: 2
---

# CodeChecker: the fix

<p class="kicker">The listener duplicates the string, and each side frees its own copy.</p>

<div class="tool">

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/nvmf/subsystem.c#L1815">master</a> <code>lib/nvmf/subsystem.c</code>, <code>listener_opts_copy()</code>, then on a click the fix, a <span class="src-local">local experiment</span></p>

<div class="an" style="--code: 60%">

<div class="mm" style="--lines: 6">

````md magic-move {at:1}
```c {none}
	SET_FIELD(sock_impl);
```
```c {all}
	if (FIELD_OK(sock_impl) && src->sock_impl != NULL) {
		dst->sock_impl = strdup(src->sock_impl);
		if (dst->sock_impl == NULL) {
			return -ENOMEM;
		}
	}
```
````

</div>

<div class="an-notes">
<div class="an-n" style="--at: 1" v-click="1">

The listener owns a copy, and frees it where it freed the pointer before.

</div>
<div class="an-n" style="--at: 3" v-click="1">

A failed copy fails the add.

</div>
<div class="an-n" style="--at: 5" v-click="1">

`transport.c` does the same for the transport listener, which held this pointer too.

</div>
</div>
</div>

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/nvmf/nvmf_rpc.c#L525">master</a> <code>lib/nvmf/nvmf_rpc.c</code>, the callback and its caller, then on a click the fix, a <span class="src-local">local experiment</span></p>

<div class="an" style="--code: 74%">

<div class="mm mm-plain" style="--lines: 9">

````md magic-move {at:2}
```c {none}
	/* Subsystem listener now owns sock_impl; detach to avoid double-free. */
	ereq->listener_opts.sock_impl = NULL;
	...
	spdk_nvmf_subsystem_add_listener_ext(subsystem, &ereq->trid, ...
					     ereq, &ereq->listener_opts);
	/* Listener now owns sock_impl via listener_opts; detach from req
	 * so the autogenerated free does not release it. */
	ereq->req.sock_impl = NULL;
	return;
```
```c {none}
	...
	spdk_nvmf_subsystem_add_listener_ext(subsystem, &ereq->trid, ...
					     ereq, &ereq->listener_opts);
	return;
```
````

</div>

<div class="an-notes">
<div class="an-n" style="--at: 1" v-click="2">

No pointer is cleared, and nothing writes to `ereq` after the call. The request frees its own string, on the early errors too.

</div>
</div>
</div>

</div>

---
part: 5
---

# Linters: clang-tidy

<p class="kicker">clang-tidy sees the types and the syntax tree. On the core libraries its stock checks report a lot, and no bug that a user would hit.</p>

<div class="tool">

<p class="cap">One stock check, by name, on one file of master</p>

```console
$ clang-tidy -p build/tidy --quiet --checks=-*,misc-unused-parameters lib/bdev/bdev.c
```

</div>

<table class="tools tidy">
  <thead><tr><th>Stock checks, on 99 files of the core libraries</th><th>Reports</th><th>Bugs a user would hit</th></tr></thead>
  <tbody>
    <tr><td><code>clang-analyzer-*</code>, default options</td><td>670</td><td>0</td></tr>
    <tr><td>checks from <code>bugprone-*</code>, <code>misc-*</code> and <code>cert-*</code></td><td>about 100</td><td>0</td></tr>
    <tr><td><code>misc-unused-parameters</code></td><td>460</td><td>0</td></tr>
  </tbody>
</table>

- 658 of the 670 advise against `memcpy()`, `memset()` and `snprintf()`.
- Nearly all of the 460 are callbacks that ignore an argument.

<p class="src">clang-tidy 23.1.6 on master: <code>lib/nvme</code>, <code>lib/nvmf</code>, <code>lib/bdev</code>, <code>lib/blob</code>, <code>lib/thread</code>, <code>lib/util</code>, <code>lib/env_dpdk</code>, <code>module/bdev/nvme</code>, <code>module/bdev/raid</code></p>

---
part: 5
---

# From grep to a rule

<p class="kicker">A grep sees text. A Semgrep rule sees C: an assignment, and what the code sets around it.</p>

<div class="tool">

<p class="cap"><span class="src-local">local experiment</span> <code>scripts/semgrep/sc-without-sct.yaml</code>, the patterns, shortened</p>

<div class="an" style="--code: 62%">

```yaml {2,3,6,12}
    patterns:
      - pattern: $S.sc = $SC;
      - pattern-not-inside: |
          $S.sct = $T;
          ...
      - pattern-not-inside: |
          $S.sc = $SC;
          ...
          $S.sct = $T;
      - metavariable-regex:
          metavariable: $SC
          regex: ^SPDK_NVME_SC_(COMPLETION_QUEUE_INVALID|...)$
```

<div class="an-notes">
<div class="an-n" style="--at: 2">

A status code is assigned.

</div>
<div class="an-n" style="--at: 3">

No match when `sct` is set before it,

</div>
<div class="an-n" style="--at: 6">

or after it.

</div>
<div class="an-n" style="--at: 12">

Only for command specific codes.

</div>
</div>
</div>

- An NVMe status is two fields. A command specific code in `sc` means something else when `sct` still says generic.

</div>

<p class="src">Semgrep 1.188.0. On <code>lib</code> and <code>module</code> on master: 1 report in 8 s. <code>enum spdk_nvme_command_specific_status_code</code> in <code>include/spdk/nvme_spec.h</code>.</p>

---
part: 5
---

# Semgrep: the bug

<p class="kicker">Set Features sets a command specific status code and leaves the status code type at zero, which is generic.</p>

<div class="tool tool-wide">

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/nvmf/ctrlr.c#L4607">master</a> <code>lib/nvmf/ctrlr.c</code>, <code>nvmf_ctrlr_set_features()</code></p>

```c {5}
	if ((cmd->nsid < ctrlr->subsys->max_nsid) && (cmd->nsid != 0)) {
		if (is_feature_ctrlr_scope(feature)) {
			SPDK_ERRLOG("Set Feature Controller scope with valid NSID. feature ID 0x%02x, NSID %u\n",
				    feature, cmd->nsid);
			response->status.sc = SPDK_NVME_SC_FEATURE_NOT_NAMESPACE_SPECIFIC;
			return SPDK_NVMF_REQUEST_EXEC_STATUS_COMPLETE;
		}
	}
```

<p class="cap"><code>semgrep scan --error --vim --config scripts/semgrep/sc-without-sct.yaml lib module</code>, exit status 1</p>

<div class="diag">

```text
lib/nvmf/ctrlr.c:4611:4:E:scripts.semgrep.sc-without-sct:SPDK_NVME_SC_FEATURE_NOT_NAMESPACE_SPECIFIC is a command specific status, but sct is not set to SPDK_NVME_SCT_COMMAND_SPECIFIC.
```

</div>

- **For an initiator.** Set Features for a controller-wide feature with `0 < nsid < max_nsid` fails with "Data SGL Length Invalid". Both codes are 0Fh.
- **Why a rule.** The unit test for this path checks `sc` and never `sct`.

</div>

---
part: 5
---

# Semgrep: the fix

<p class="kicker">One line sets the type next to the code, as the function does for its other command specific error.</p>

<div class="tool tool-wide">

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/nvmf/ctrlr.c#L4608">master</a> <code>lib/nvmf/ctrlr.c</code>, then on a click the fix, a <span class="src-local">local experiment</span></p>

<div class="mm" style="--lines: 7">

````md magic-move
```c {none}
		if (is_feature_ctrlr_scope(feature)) {
			SPDK_ERRLOG("Set Feature Controller scope with valid NSID. feature ID 0x%02x, NSID %u\n",
				    feature, cmd->nsid);
			response->status.sc = SPDK_NVME_SC_FEATURE_NOT_NAMESPACE_SPECIFIC;
			return SPDK_NVMF_REQUEST_EXEC_STATUS_COMPLETE;
		}
```
```c {4}
		if (is_feature_ctrlr_scope(feature)) {
			SPDK_ERRLOG("Set Feature Controller scope with valid NSID. feature ID 0x%02x, NSID %u\n",
				    feature, cmd->nsid);
			response->status.sct = SPDK_NVME_SCT_COMMAND_SPECIFIC;
			response->status.sc = SPDK_NVME_SC_FEATURE_NOT_NAMESPACE_SPECIFIC;
			return SPDK_NVMF_REQUEST_EXEC_STATUS_COMPLETE;
		}
```
````

</div>

<p class="cap"><span class="src-local">local experiment</span> one assert added to <code>test_set_get_features</code> in the unit test, run on master</p>

<div class="diag">

```text
FAILED  1. ctrlr_ut.c:1737 - rsp.nvme_cpl.status.sct == SPDK_NVME_SCT_COMMAND_SPECIFIC
```

</div>

- With the fix the assert passes, and the rule reports nothing.

</div>

---
part: 5
---

# SPDK's patterns, as rules

<p class="kicker">A Coccinelle rule follows every path through one function. This one matches a path from a lock to a return with no visible unlock.</p>

<div class="tool">

<p class="cap"><span class="src-local">local experiment</span> <code>lock-return.cocci</code>, its core</p>

<div class="an" style="--code: 58%">

```text {1,3,4,7,8,10}
@r exists@
expression l;
identifier lk =~ "^(pthread_mutex_lock|...)$";
identifier ul =~ "^(pthread_mutex_unlock|...)$";
position p, q;
@@
lk@p(l);
... when != ul(l)
    when != spdk_spin_held(l)
return@q ...;
```

<div class="an-notes">
<div class="an-n" style="--at: 1">

One path that fits is enough for a report.

</div>
<div class="an-n" style="--at: 3">

`lk` is any of the tree's lock calls,

</div>
<div class="an-n" style="--at: 4">

and `ul` any of its unlock calls.

</div>
<div class="an-n" style="--at: 7">

The lock `l` is taken.

</div>
<div class="an-n" style="--at: 8">

Then any code that does not unlock `l`.

</div>
<div class="an-n" style="--at: 10">

A return with `l` still held.

</div>
</div>
</div>

<div class="diag">

```text
module/accel/dpdk_compressdev/accel_dpdk_compressdev.c:792:2-8: return with the lock taken at line 780 still held
```

</div>

- The full rule skips locks held on purpose: 2 reports, both real, in 5 s. This one holds the mutex once asserts are compiled out.

</div>

<p class="src">Coccinelle 1.3.3, on the 365 <code>.c</code> files of <code>lib/</code> and <code>module/</code> at <a href="https://github.com/spdk/spdk/commit/5e718baec525c8da03c4469cf1d55464fc580927">5e718baec5</a>. The core alone gives 7 reports.</p>

---
part: 6
---

# Annotations: lock analysis

<p class="kicker">One line names the lock of a field. clang then warns, at build time, where it cannot establish that the lock is held. An assert checks the paths a test runs.</p>

<div class="tool">

<p class="cap"><span class="src-local">local experiment</span> <code>include/spdk/bdev_module.h</code>, a field of <code>struct spdk_bdev</code></p>

```c {2}
		/** List of open descriptors for this block device. */
		TAILQ_HEAD(, spdk_bdev_desc) open_descs SPDK_GUARDED_BY(&spinlock);
```

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/bdev/bdev.c#L8162">master</a> <code>lib/bdev/bdev.c</code>, <code>bdev_reset_complete()</code>, and what clang prints for it with that line</p>

<div class="an" style="--code: 66%">

```c {2,5}
	bdev->internal.reset_in_progress = NULL;
	spdk_spin_unlock(&bdev->internal.spinlock);
	...
	if (bdev->internal.status == SPDK_BDEV_STATUS_REMOVING &&
	    TAILQ_EMPTY(&bdev->internal.open_descs)) {
```

<div class="an-notes">
<div class="an-n" style="--at: 2">

The lock is dropped.

</div>
<div class="an-n" style="--at: 5">

The list is read without it.

</div>
</div>
</div>

<div class="diag">

```text
lib/bdev/bdev.c:8176:34: warning: reading variable 'open_descs' requires holding spdk_spinlock '&__bdev_internal_fields::spinlock' [-Wthread-safety-analysis]
```

</div>

</div>

---
part: 7
---

# Sanitizers: SPDK's pools

<p class="kicker">A freed <code>bdev_io</code> usually goes to a per-thread cache, not to malloc. Poison it there, and ASan reports a use while it is cached.</p>

<div class="tool">

<p class="cap"><span class="src-local">local experiment</span> <strong>1. Freed.</strong> <code>spdk_bdev_free_io()</code> puts it in the cache, and <code>bdev_io_poison_cached()</code> poisons it</p>

<div class="an" style="--code: 74%">

```c {4,5}
		STAILQ_INSERT_HEAD(&ch->per_thread_cache, bdev_io, internal.buf_link);
		bdev_io_poison_cached(bdev_io);
...
	SPDK_ASAN_POISON(bdev_io, link);
	SPDK_ASAN_POISON((char *)bdev_io + end, g_bdev_io_ele_size - end);
```

<div class="an-notes">
<div class="an-n" style="--at: 4">

Poisoned: every byte but the cache link `buf_link`.

</div>
</div>
</div>

<p class="cap"><span class="src-local">local experiment</span> <strong>2. Handed out.</strong> <code>bdev_channel_get_io()</code> takes it from the cache and unpoisons it</p>

<div class="an" style="--code: 74%">

```c {3}
		STAILQ_REMOVE_HEAD(&ch->per_thread_cache, internal.buf_link);
		...
		SPDK_ASAN_UNPOISON(bdev_io, g_bdev_io_ele_size);
```

<div class="an-notes">
<div class="an-n" style="--at: 3">

Unpoisoned: usable again.

</div>
</div>
</div>

- The commit says this found two uses of a freed `bdev_io`, in `_bdev_abort()` and `bdev_io_get_buf_complete()`.

</div>

<p class="src">The same series poisons free mempool elements and iobuf buffers too. <code>lib/bdev/bdev.c</code> in a local experiment, not upstream.</p>

---
part: 7
clicks: 1
track:
  heads: [ "Hugepage memory: LSan does not track it", "The `malloc()` heap: LSan tracks it" ]
  rows:
    - when: Before
      buffer: buffer from `spdk_zmalloc()`
      heap: nothing for this buffer
      leak: "A leaked buffer: LSan reports nothing."
    - when: After
      at: 1
      header: header
      buffer: buffer from `spdk_zmalloc()`
      link: hidden pointer
      heap: tag, 24 bytes
      tag: true
      leak: "A leaked buffer: its tag is never freed, and LSan finds no pointer to it. LSan reports the tag, with the stack that asked for the buffer."
---

# Sanitizers: hugepage memory

<p class="kicker">LSan tracks <code>malloc()</code>. Give every hugepage buffer a small <code>malloc()</code> block of its own, and LSan reports the leak.</p>

<TagTrack v-bind="$frontmatter.track" />

<div class="tool">

<p class="say">DPDK allocates the tag with each buffer of its hugepage heap, and frees it with the buffer. A whole mempool is one buffer to DPDK, so SPDK does the same for each object in <code>spdk_mempool_get()</code> and <code>spdk_mempool_put()</code>.</p>

</div>

<p class="src"><span class="src-local">local experiment</span>: a change in DPDK's heap and one in <code>lib/env_dpdk/env.c</code>, built with <code>configure --enable-asan --enable-lsan-hugepages</code></p>

---
part: 7
---

# Hugepage memory: the bug

<p class="kicker">A failed recovery frees neither the 4 KiB metadata page nor the list of extent-page numbers.</p>

<div class="tool">

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/blob/blobstore.c#L4406">master</a> <code>lib/blob/blobstore.c</code>, <code>bs_load_ctx_fail()</code>: all that it frees of the load</p>

```c
	spdk_free(ctx->mask);
	spdk_free(ctx->super);
	...
```

<p class="cap">The tracker's report at exit, from the local experiment. The 24 bytes are its tag for the 4 KiB page.</p>

<div class="diag">

```text
Direct leak of 24 byte(s) in 1 object(s) allocated from:
    ...
    #7 0x000000632341 in spdk_zmalloc lib/env_dpdk/env.c:56
    #8 0x00000055f1fd in bs_load_replay_md lib/blob/blobstore.c:4972
    ...
Direct leak of 4 byte(s) in 1 object(s) allocated from:
    ...
    #1 0x00000055d26f in bs_load_replay_md_parse_page lib/blob/blobstore.c:4672
    ...
```

</div>

- **For a user.** In this run, a failed load of the lvol store left one metadata page of hugepage memory allocated.
- **Why the tracker.** Plain LSan reports only the 4-byte list. Free that, and it is silent while the page still leaks.

</div>

---
part: 7
---

# Hugepage memory: the fix

<p class="kicker">Both buffers are freed where the load fails.</p>

<div class="tool">

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/blob/blobstore.c#L4402">master</a> <code>lib/blob/blobstore.c</code>, then on a click the fix, a <span class="src-local">local experiment</span></p>

<div class="mm" style="--lines: 9">

````md magic-move
```c {none}
bs_load_ctx_fail(struct spdk_bs_load_ctx *ctx, int bserrno)
{
	assert(bserrno != 0);

	spdk_free(ctx->mask);
	spdk_free(ctx->super);
	...
```
```c {5-6}
bs_load_ctx_fail(struct spdk_bs_load_ctx *ctx, int bserrno)
{
	assert(bserrno != 0);

	spdk_free(ctx->page);
	free(ctx->extent_page_num);
	spdk_free(ctx->mask);
	spdk_free(ctx->super);
	...
```
````

</div>

</div>

---
part: 8
scores:
  max: 151
  limit: 25
  rows:
    - { score: 151, name: blob_parse_page() }
    - { score: 132, name: spdk_json_parse() }
    - { score: 119, name: build_eal_cmdline() }
    - { score: 111, name: spdk_app_parse_args() }
    - { score: 102, name: nvmf_rdma_request_process() }
    - { score: 35, name: bdev_nvme_update_io_path_stat(), kind: example }
    - { score: 25, label: the limit, kind: limit }
---

# Complexity: a limit of 25

<p class="kicker">A function scores a point for each decision, and more the deeper it is nested. A new function over 25 should not merge.</p>

<div class="cx">
  <p class="cx-cap"><a class="src-master" href="https://github.com/spdk/spdk/tree/5e718baec525c8da03c4469cf1d55464fc580927">master</a> the five highest scores in <code>lib</code> and <code>module</code>, and the example of the next slides</p>
  <ScoreBars v-bind="$frontmatter.scores" />
</div>

- 116 functions are over 25 today. They go on a list, and the list can only get shorter.

<p class="src">clang-tidy 23.1.6, <code>readability-function-cognitive-complexity</code> with <code>Threshold: 25</code>, on a <span class="src-local">local experiment</span>. 5,846 functions scored; the median is 3.</p>

---
part: 8
---

# Complexity: the function

<p class="kicker"><code>bdev_nvme_update_io_path_stat()</code> scores 35. Each I/O type repeats the same ten lines.</p>

<div class="tool">

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/module/bdev/nvme/bdev_nvme.c#L1586">master</a> <code>module/bdev/nvme/bdev_nvme.c</code>, the first of five cases</p>

```c
	switch (bdev_io->type) {
	case SPDK_BDEV_IO_TYPE_READ:
		stat->bytes_read += num_blocks * blocklen;
		stat->num_read_ops++;
		stat->read_latency_ticks += tsc_diff;
		if (stat->max_read_latency_ticks < tsc_diff) {
			stat->max_read_latency_ticks = tsc_diff;
		}
		if (stat->min_read_latency_ticks > tsc_diff) {
			stat->min_read_latency_ticks = tsc_diff;
		}
		break;
	...
```

<div class="diag">

```text
module/bdev/nvme/bdev_nvme.c:1571:1: warning: function 'bdev_nvme_update_io_path_stat' has cognitive complexity of 35 (threshold 25) [readability-function-cognitive-complexity]
```

</div>

- Write, unmap and copy have the same ten lines. Zero copy has them twice, one level deeper, for 17 of the 35 points.

</div>

<p class="src">clang-tidy 23.1.6. The path before <code>module/</code> is cut.</p>

---
part: 8
---

# Complexity: the rewrite

<p class="kicker">One helper holds the ten lines, and zero copy calls it. The score goes from 35 to 6.</p>

<div class="tool">

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/module/bdev/nvme/bdev_nvme.c#L1620">master</a> the zero copy case, then on a click the rewrite, a <span class="src-local">local experiment</span></p>

<div class="mm" style="--lines: 13">

````md magic-move
```c {none}
	case SPDK_BDEV_IO_TYPE_ZCOPY:
		/* Track the data in the start phase only */
		if (!bdev_io->u.bdev.zcopy.start) {
			break;
		}
		if (bdev_io->u.bdev.zcopy.populate) {
			stat->bytes_read += num_blocks * blocklen;
			...
		} else {
			stat->bytes_written += num_blocks * blocklen;
			...
		}
		break;
```
```c {none}
	if (type == SPDK_BDEV_IO_TYPE_ZCOPY) {
		/* Track the data in the start phase only */
		if (!bdev_io->u.bdev.zcopy.start) {
			return;
		}
		type = bdev_io->u.bdev.zcopy.populate ?
		       SPDK_BDEV_IO_TYPE_READ : SPDK_BDEV_IO_TYPE_WRITE;
	}

	bdev_nvme_io_path_stat_add(bio->io_path->stat, type, num_bytes, tsc_diff);
```
````

</div>



</div>

---
part: 9
---

# Formal proofs

<p class="kicker">A bounded proof tries every input up to a size. When a resize succeeds here, every requested cluster must be allocated.</p>

<div class="tool">

<p class="cap"><span class="src-local">local experiment</span> <code>test/formal/blob/blob_resize.c</code>, the harness that CBMC runs</p>

<div class="an" style="--code: 55%">

```c {2,5,6,8,10,15}
	for (page = 0; page < MD_PAGES; page++) {
		if (nondet_bool()) {
			spdk_bit_array_set(bs.used_md_pages, page);
	...
	sz = nondet_u64();
	__CPROVER_assume(sz <= MAX_CLUSTERS);

	rc = blob_resize(&blob, sz);
	...
	if (rc != 0) {
		...
		return;
	}
	...
	assert(blob.active.num_allocated_clusters == sz);
```

<div class="an-notes">
<div class="an-n" style="--at: 2">

`nondet_bool()` is both true and false. CBMC covers every set of used pages.

</div>
<div class="an-n" style="--at: 5">

`nondet_u64()` is any 64-bit value.

</div>
<div class="an-n" style="--at: 6">

An assumption drops the inputs outside the bound.

</div>
<div class="an-n" style="--at: 8">

The real `blob_resize()`. The harness sets 2 clusters to an extent page, where the code has 512.

</div>
<div class="an-n" style="--at: 11">

A failed resize is accepted, once the harness has checked that nothing was taken.

</div>
<div class="an-n" style="--at: 15">

After a success, CBMC prints any input that breaks this.

</div>
</div>
</div>

</div>

<p class="src">CBMC 6.10. The bounds: 4 metadata pages and sizes up to 6 clusters.</p>

---
part: 9
---

# Formal proofs: the bug

<p class="kicker">One free metadata page passes the check for any number of new extent pages.</p>

<div class="tool">

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/blob/blobstore.c#L2314">master</a> <code>lib/blob/blobstore.c</code>, <code>blob_resize()</code></p>

```c {3}
		lfmd = 0;
		for (i = current_num_ep; i < new_num_ep ; i++) {
			lfmd = spdk_bit_array_find_first_clear(blob->bs->used_md_pages, lfmd);
			if (lfmd == UINT32_MAX) {
				...
```

<p class="cap">CBMC on master with the harness of the local experiment: the failing lines of its log, 23 s</p>

<div class="diag">

```text
[harness.assertion.5] line 139 assertion blob.active.num_allocated_clusters == sz: FAILURE
[harness.assertion.6] line 143 assertion blob.active.clusters[cluster] != 0: FAILURE
[harness.assertion.7] line 147 assertion blob.active.extent_pages[ep] != 0: FAILURE
** 3 of 42789 failed (4 iterations)
VERIFICATION FAILED
```

</div>

- **For a user.** When metadata pages run short, a resize of a thick lvol can return 0 with clusters missing.
- **Why a proof.** It takes one exact set of used pages. CBMC tries every set.

</div>

---
part: 9
clicks: 1
---

# Formal proofs: the fix

<p class="kicker">The search starts past the page found last, and never at page 0. Within the bounds, the proof then passes.</p>

<div class="tool">

<p class="cap"><a class="src-master" href="https://github.com/spdk/spdk/blob/5e718baec525c8da03c4469cf1d55464fc580927/lib/blob/blobstore.c#L2314">master</a> <code>lib/blob/blobstore.c</code>, then on a click the fix, a <span class="src-local">local experiment</span></p>

<div class="mm" style="--lines: 9">

````md magic-move
```c {none}
		lfmd = 0;
		for (i = current_num_ep; i < new_num_ep ; i++) {
			lfmd = spdk_bit_array_find_first_clear(blob->bs->used_md_pages, lfmd);
			if (lfmd == UINT32_MAX) {
				/* No more free md pages. Cannot satisfy the request */
				rc = -ENOSPC;
				goto out;
			}
		}
```
```c {3}
		lfmd = 0;
		for (i = current_num_ep; i < new_num_ep ; i++) {
			lfmd = spdk_bit_array_find_first_clear(blob->bs->used_md_pages, lfmd + 1);
			if (lfmd == UINT32_MAX) {
				/* No more free md pages. Cannot satisfy the request */
				rc = -ENOSPC;
				goto out;
			}
		}
```
````

</div>
<div class="diag ok" v-click="1">

```text
** 0 of 42789 failed (1 iterations)
VERIFICATION SUCCESSFUL
```

</div>

- Each new extent page needs a metadata page of its own, and page 0 is never one.
- The bounds: 4 metadata pages, up to 6 clusters, 2 clusters to an extent page.

</div>

---
part: 10
---

# Other tools

<p class="kicker">Six more tools, each for something the tools so far do not check.</p>

<table class="tools">
  <thead><tr><th>Tool</th><th>What it checks</th></tr></thead>
  <tbody>
    <tr><td>cppcheck</td><td>leaks, NULL and out-of-bounds use within a file, from the source alone, with no build</td></tr>
    <tr><td>Infer</td><td>leaks, NULL dereferences and unreleased resources, followed across functions and files</td></tr>
    <tr><td>sparse</td><td>a big-endian field used as a CPU value, once the field's type is marked <code>__bitwise</code></td></tr>
    <tr><td>include-what-you-use</td><td>every file includes the header of each symbol it uses, and no header it does not use</td></tr>
    <tr><td>pahole</td><td>the layout of a struct as compiled: holes, padding, and the fields that share a cache line</td></tr>
    <tr><td>MSan</td><td>a read of memory that was never written, at run time</td></tr>
  </tbody>
</table>

---
part: 11
---

# An LLM, last

<p class="kicker">Layering is a judgement call that no tool checks. Once the guidance is written down, a reviewer can apply it, and so can an LLM.</p>

<div class="instr">

Logic that every transport needs belongs in the generic layer. When a change adds the same handling to `tcp.c` and to `rdma.c`, ask why it is not in `lib/nvmf`.

</div>

- It states SPDK's decision and the reason, not how to prompt a model.
- It is kept in the tree and reviewed like code.

---
part: 12
next:
  - {
      kind: Before you post a Gerrit comment,
      title: "Could a rule say this?",
      text: "Write the rule, and nobody has to leave that comment again."
    }
  - {
      kind: After a bug is fixed,
      title: Search for its pattern.,
      text: "Go through the fixed issues, find what was wrong in each, and enforce
        it."
    }
  - {
      kind: In your own code,
      title: Run one of these tools.,
      text: "One flag, one rule or one annotation, and read what it prints."
    }
---

# What to do next

<p class="kicker">Flags, analyzers, rules, annotations, sanitizers, limits and proofs all check a pattern that someone wrote down once.</p>

<Cards :items="$frontmatter.next" />

<p class="next-go">Today we decide for each tool: blocking, advisory or not now.</p>
