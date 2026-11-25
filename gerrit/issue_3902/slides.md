---
theme: ../../theme
title: "#3902: RDMA hotplug stall in interrupt mode"
---

<div class="cover">
  <p class="big"><a href="https://github.com/spdk/spdk/issues/3902">#3902</a></p>
  <h1>RDMA hotplug stall in interrupt mode</h1>
  <p class="lede">Gerrit <a href="https://review.spdk.io/c/spdk/spdk/+/29805">29805</a> to <a href="https://review.spdk.io/c/spdk/spdk/+/29809">29809</a></p>
</div>

<p class="src">Patch set 2, on SPDK master <a href="https://github.com/spdk/spdk/commit/741674cce3"><code>741674cce3</code></a>.</p>


---

# add_ns hangs for 9 s and the target drops the host

Failed HPE job reported in [#3902](https://github.com/spdk/spdk/issues/3902), run [45389640978](https://github.com/spdk/spdk-ci/actions/runs/45389640978/attempts/1):

| Time | What |
|---|---|
| 12:14:46.6 | perf starts, Keep Alive timeout 10&nbsp;s |
| 12:14:48.0 | `nvmf_subsystem_remove_ns` NSID 1 |
| 12:14:48.9 | `nvmf_subsystem_add_ns Delay0` starts |
| 12:14:48.9 to 57.9 | perf: about 274,000 reads fail with `sc=11` |
| 12:14:56.8 | target: `due to keep alive timeout` |
| 12:14:58.0 | `add_ns` returns after **9.1 s** |
| 12:14:58.8 | host: `aborting queued i/o`, then perf reports errors |

The target drops the host after 10&nbsp;s without a processed Keep Alive. The host sends one every 5&nbsp;s, so they most likely waited on the paused admin qpair.

<p class="src">hpe-nvmf-rdma job, interrupt-mode <code>nvmf_ns_hotplug_stress</code>. Times from the GitHub job log. The target checks Keep Alive every 10 s (<code>nvmf_ctrlr_keep_alive_poll()</code>).</p>

---

# The test removes and re-adds a namespace under perf load

Both namespace RPCs pause the subsystem, one poll group at a time.

1. `nvmf_tgt` runs on 3 cores in interrupt mode, so it has 3 poll groups.
2. NSID 1 is `Delay0`, which delays reads by 1 s. NSID 2 is `NULL1`.
3. perf sends random 512 B reads for 30 s, at queue depth 128 per namespace. `-Q 1000` keeps it running on errors.
4. Until perf exits, the script removes and re-adds NSID 1 and resizes `NULL1`.

<p class="src"><code>test/nvmf/target/ns_hotplug_stress.sh</code></p>

---

# Polled mode polls each CQ once per pass

<ThreadLane mode="poll" />

- `nvmf_rdma_poll_group_poll()` reaps at most 32 entries per CQ.
- The thread runs messages, such as the pause, between two calls.

---

# Interrupt mode repeats while polls reap SENDs

<ThreadLane mode="intr" />

- The completion channel fd wakes the thread. `nvmf_rdma_poll_group_intr()` acks the event and re-arms the CQ.
- On master it then polls again as long as a poll reaps a successful SEND. Messages and timers wait.

```c
do {
	rc = nvmf_rdma_poller_poll(rtransport, poller);
	if (rc > 0) {
		count += rc;
	}
} while (rc > 0);
```

---

# Failure: inline errors can keep the callback running

<ThreadLane mode="stall" />

- Reads to the removed NSID 1 fail inline with `sc=11`, and perf resubmits them at once, so each poll can reap a SEND.
- If A stays in the callback, its pause waits and `add_ns` hangs.
- If B paused first, Keep Alive queues on its admin qpair. After 10 s with no Keep Alive processed, B starts disconnecting the host.

---

# Fix: the CQ callback returns after at most 8 polls

<ThreadLane mode="fixed" />

- After 8 polls that all reap a SEND, it writes an eventfd and returns.
- Returning gives the thread a chance to run the pause.

---

# Both hardware runners stall. HPE drops the host more often.

<GapChart />

- Without the series, 5 of 15 HPE jobs logged a Keep Alive timeout and 3&nbsp;failed. No NVIDIA job logged one, and `add_ns` waited until perf ended.

<p class="src">15 latest per-patch runs with both jobs, 25 November 2026. Series: run <a href="https://github.com/spdk/spdk-ci/actions/runs/45652034167">45652034167</a>, patch set 2. NVIDIA timeouts in <a href="https://github.com/spdk/spdk/issues/3902">#3902</a>: <a href="https://github.com/spdk/spdk-ci/actions/runs/34527566009/attempts/1">34527566009</a>, <a href="https://github.com/spdk/spdk-ci/actions/runs/44715951313/attempts/1">44715951313</a>.</p>

---

# Soft-RoCE stalled with 16 host CPUs, not with 4

The same test over Soft-RoCE, in the spdk-ci VM with 8 vCPUs:

| Host | SPDK | Runs | Failed | Longest `add_ns` |
|---|---|---|---|---|
| Local, 16 CPUs | master | 77 | 6 | 28 s |
| Local, limited to 4 CPUs | master | 20 | 0 | 1 s |
| GitHub runner, 4 CPUs | master, run [45642650473](https://github.com/tomzawadzki/spdk-ci/actions/runs/45642650473) | 100 | 0 | 1 s |
| Local, 16 CPUs | <span class="ok">series</span> | 100 | <span class="ok">0</span> | <span class="ok">1 s</span> |
| GitHub runner, 4 CPUs | <span class="ok">series</span>, run [45642762466](https://github.com/tomzawadzki/spdk-ci/actions/runs/45642762466) | 100 | <span class="ok">0</span> | <span class="ok">1 s</span> |

On master, perf logged about 57,000 failed reads a second during `add_ns` with 16 CPUs, and 18,500 with 4. My guess is that at the lower rate a poll sometimes reaps no SEND and the loop ends.

<p class="src">CI job on my <a href="https://github.com/tomzawadzki/spdk-ci/tree/rxe_job">rxe_job</a> branch. Times have 1 s resolution. In 20 of the 77 local master runs with 16 CPUs, the admin qpair was on the same poll group every time, and 5 of them logged a Keep Alive timeout.</p>


---

# With the series, the longest add_ns on hardware was 0.30 s

| Longest `add_ns` | Without the series | With the series |
|---|---|---|
| HPE | 7.4 to 28.0 s, 15 jobs, 3 failed | <span class="ok">0.28 s and 0.30 s</span>, 2 jobs |
| NVIDIA | 28.0 to 29.0 s, 15 jobs | <span class="ok">0.24 s and 0.26 s</span>, 2 jobs |

The logs show slow `add_ns` calls, not the loop itself. Stack samples during the stall could show whether `nvmf_tgt` stays in the CQ callback.

<p class="src">Series: CI runs <a href="https://github.com/spdk/spdk-ci/actions/runs/45420233638">45420233638</a> on patch set 1 and <a href="https://github.com/spdk/spdk-ci/actions/runs/45652034167">45652034167</a> on patch set 2.</p>


---

<CommitHead change="29805" :pos="1" :total="5" subject="nvmf/rdma: build the interrupt mode code on Linux only" stat="lib/nvmf/rdma.c, 8 lines added" />

# Interrupt mode code goes under `__linux__`

<div class="cols">
<div>

- Interrupt mode exists only on Linux, and only there does `spdk/stdinc.h` include `sys/eventfd.h`.
- [29807](https://review.spdk.io/c/spdk/spdk/+/29807) can then call `eventfd()` without breaking FreeBSD.

</div>
<div>

```c
#ifdef __linux__
	if (spdk_interrupt_mode_is_enabled()) {
		poller->cq_intr = SPDK_INTERRUPT_REGISTER_FOR_EVENTS(
				  poller->comp_channel->fd, events,
				  nvmf_rdma_poll_group_intr, poller);
		...
	}
#endif
```

</div>
</div>

---

<CommitHead change="29806" :pos="2" :total="5" subject="nvmf/rdma: move the interrupt mode CQ polling to its own function" stat="lib/nvmf/rdma.c, 20 lines added, 11 removed" />

# The poll loop moves into a helper

<div class="cols">
<div>

- `nvmf_rdma_poll_group_intr()` keeps the CQ event handling.
- The loop moves, unchanged, into a helper for [29807](https://review.spdk.io/c/spdk/spdk/+/29807)'s eventfd.

</div>
<div>

```c
static int
nvmf_rdma_poller_intr_poll(void *ctx)
{
	...
	do {
		rc = nvmf_rdma_poller_poll(rtransport, poller);
		if (rc > 0) {
			count += rc;
		}
	} while (rc > 0);

	return rc ? rc : count;
}
```

</div>
</div>

---

<CommitHead change="29807" :pos="3" :total="5" subject="nvmf/rdma: add an eventfd that runs the CQ poll in interrupt mode" stat="lib/nvmf/rdma.c, 25 lines added" />

# Each interrupt-mode poller gets an eventfd

<div class="cols">
<div>

- The CQ raises an event only for new completions. The eventfd covers entries already in the CQ.
- The eventfd's callback is `nvmf_rdma_poller_intr_poll()`. [29808](https://review.spdk.io/c/spdk/spdk/+/29808) adds the write.

</div>
<div>

```c
poller->resched_fd = eventfd(0, EFD_NONBLOCK | EFD_CLOEXEC);
...
intr_opts.fd_type = SPDK_FD_TYPE_EVENTFD;
poller->resched_intr = SPDK_INTERRUPT_REGISTER_EXT(
		poller->resched_fd, nvmf_rdma_poller_intr_poll,
		poller, &intr_opts);
```

</div>
</div>

---

<CommitHead change="29808" :pos="4" :total="5" subject="nvmf/rdma: limit the CQ polls done for one interrupt" stat="lib/nvmf/rdma.c, 13 lines added, 6 removed" fix />

# Bound the callback to 8 polls

<div class="cols">
<div>

- A poll that returns 0 or an error ends the loop, as before.
- After 8 polls that all reap a SEND, it writes the eventfd and returns.
- Eight full polls can reap 256 entries, one RECV and one SEND for each of 128 commands.

</div>
<div>

```c
#define NVMF_RDMA_MAX_POLLS_PER_INTR	8

for (i = 0; i < NVMF_RDMA_MAX_POLLS_PER_INTR; i++) {
	rc = nvmf_rdma_poller_poll(rtransport, poller);
	if (rc <= 0) {
		return rc ? rc : count;
	}
	count += rc;
}

if (eventfd_write(poller->resched_fd, 1) != 0) {
	...
	return -1;
}
```

</div>
</div>

<p class="src"><code>Fixes: <a href="https://github.com/spdk/spdk/commit/0a51da754f94">0a51da754f94</a> ("nvmf/rdma: Interrupt mode support")</code>, <code>Fixes: <a href="https://github.com/spdk/spdk/issues/3902">#3902</a></code></p>

---

<CommitHead change="29809" :pos="5" :total="5" subject="test/nvmf: time out the namespace RPCs in ns_hotplug_stress" stat="test/nvmf/target/ns_hotplug_stress.sh, 4 lines added, 2 removed" />

# Fail the test on a stuck namespace RPC

<div class="cols">
<div>

- The 60&nbsp;s `rpc.py` default let a 29&nbsp;s `add_ns` pass. Add and remove now get 10&nbsp;s each.
- Without [29808](https://review.spdk.io/c/spdk/spdk/+/29808), `add_ns` timed out in 4 of 4 local Soft&#8209;RoCE runs.

</div>
<div>

```bash
hotplug_rpc_timeout=10

while kill -0 $PERF_PID; do
	$rpc_py -t $hotplug_rpc_timeout nvmf_subsystem_remove_ns
	$rpc_py -t $hotplug_rpc_timeout nvmf_subsystem_add_ns
```

<div class="log">Timeout while waiting for response:</div>

</div>
</div>
