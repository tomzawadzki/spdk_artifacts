---
theme: ../../../theme
title: SPDK state of the project 2026
author: Tomasz Zawadzki, Nutanix
defaults:
  class: middle
---

<Cover title="State of the project 2026" sub="SPDK since DevMeetup '25" />

---
part: 1
cards:
  - { kind: Releases, title: Three releases, text: 'v26.01 LTS, v26.05 and v26.09' }
  - { kind: New core maintainer, title: Boris Glimcher, text: Dell }
  - kind: Funding
    title: LFX Crowdfunding
    text: '[SPDK takes donations on LFX](https://crowdfunding.linuxfoundation.org/initiatives/storage-performance-development-kit)'
  - kind: Security
    title: GitHub Security Advisories
    text: '[Report a vulnerability privately](https://github.com/spdk/spdk/security/advisories/new)'
---

# Milestones

<Cards :cols="2" :items="$frontmatter.cards" />

---
part: 1
---

# Commits and authors

<p class="kicker">1780 commits from 105 authors in the 14 months since v25.09, against 870 in the year before.</p>

<table class="sop-stats">
  <thead>
    <tr><th>Window</th><th>Commits</th><th>Authors</th><th>Top 10 authors</th><th>Lines added</th><th>Lines removed</th></tr>
  </thead>
  <tbody>
    <tr><td>v22.09 to v23.09</td><td>2068</td><td>110</td><td>65%</td><td>107k</td><td>28k</td></tr>
    <tr><td>v23.09 to v24.09</td><td>2021</td><td>103</td><td>67%</td><td>107k</td><td>21k</td></tr>
    <tr><td>v24.09 to v25.09</td><td>870</td><td>91</td><td>67%</td><td>33k</td><td>32k</td></tr>
    <tr><td>v25.09 to master</td><td>1780</td><td>105</td><td>73%</td><td>88k</td><td>50k</td></tr>
  </tbody>
  <tbody class="sop-stats-other" v-click>
    <tr><td>Other repositories</td><td>213</td><td>10</td><td></td><td>6.0k</td><td>1.6k</td></tr>
  </tbody>
</table>

<p class="src"><code>git log --no-merges --format=%aN v25.09..origin/master | sort | uniq -c | sort -rn</code> and <code>git diff --shortstat v25.09...origin/master</code>, origin/master on 2 December 2026.</p>

---
part: 1
figure:
  title: Commits to spdk/spdk since v25.09
  total: 1780
  unknown: 24
  orgs:
    - { name: Nutanix, n: 675 }
    - { name: Dell, n: 497 }
    - { name: NVIDIA, n: 301 }
    - { name: DataCore, n: 55 }
    - { name: Oracle, n: 39 }
    - { name: Solidigm, n: 28 }
    - { name: Intel, n: 25 }
    - { name: Kalray, n: 25 }
    - { name: Alibaba, n: 16 }
    - { name: SanDisk, n: 12 }
    - { name: Sina, n: 12 }
    - { name: Xinnor, n: 10 }
  others:
    [
      Tencent,
      AMD,
      ISCAS,
      Silk,
      Mindsw,
      HPE,
      SmartX,
      TU Munich,
      Cisco,
      Google,
      IBM,
      StarWind,
      DDN,
      Huawei,
      JD,
      Kylinos,
      Marvell,
      Memblaze,
      Samsung,
      Unvertical
    ]
---

# Who wrote them

<OrgCommits v-bind="$frontmatter.figure" />

<p class="src"><code>git log --no-merges --format=%aE v25.09..origin/master</code>, by the domain of the author's address.</p>

---
part: 1
figure:
  caption: after v25.09
  names: [
    Modali Bhagyada, Nelson Bighetti, Omer Brezel, Tiago Castro, Valerii Hlushkov, Adarsh Pradhan JMT,
    Volodymyr Khrystenko, Vineet Madan, Umang Patel, Vinoth Rajagopal, Abhilash Shetty, Maneesh Singhal,
    Thore Sommer, Alexey Alyaev, Arsenii Ermilov, Denys Hlushkov, Pengpeng Hou, Lukasz Kornicki,
    Pablo de Lara, Ligj Linn, Max Makarov, Sri Nishanth Molleti, Scott Morris, Rui Oliveira, Jeff Olivier,
    Prakhar Pandey, Puspak Sahu, Rafal Szczepaniak, Yuan Xin, Pauline Bouvier, Huilin Cen, Sunghwan Kim,
    Mohamed Feroz Abdul Majeeth, Yehor Malikov, Akhil Mishra, Ayush Rathi, Ruiery, Sun Yuechi,
    Mariusz Barczak, Jordan Cutifani, Tomasz Frankowski, Dror Guy, Jinhua Huang, Vinay Kumar BC,
    Honggang Li, Kanav Sooden, Jerome Tollet
  ]
---

# First-time contributors

<FirstCommits v-bind="$frontmatter.figure" />

---
part: 1
---

# Performance reports and CI

<p class="kicker">Three new performance reports, and two more companies run CI on Gerrit changes.</p>

- Performance reports for v26.01:
  - [NVMe-oF RDMA on the NVIDIA BlueField-3](https://review.spdk.io/download/performance-reports/SPDK_rdma_nvda_perf_report_2601.pdf)
  - [NVMe bdev on a Dell PowerEdge with AMD EPYC](https://review.spdk.io/download/performance-reports/SPDK_nvme_bdev_perf_report_amd_2601.pdf)
  - [NVMe-oF RDMA on AMD EPYC](https://review.spdk.io/download/performance-reports/SPDK_rdma_amd_dell_perf_report_2601.pdf)
- New CI runners from companies that vote on Gerrit:
  - NVIDIA runs NVMe-oF RDMA and TCP tests.
  - Unvertical runs the OCF tests.

---
part: 2
class: sop-rows
---

# NVMe-oF target

- **NVMe 2.0 compliance.** The target reports version 2.0 and has the Identify data, log pages and registers that 2.0 requires.
- **RDMA interrupt mode.** The RDMA transport can wait for completion events instead of polling.
- **Key Value namespaces.** The target exports KV-capable bdevs. The new `kvmalloc` bdev keeps keys in memory for testing.
- **Command passthrough.** When enabled by RPC, firmware, security, sanitize and NVMe-MI commands go through to the drive.
- **Administrative controllers.** A subsystem can accept admin commands only, with no I/O queues.
- **DSM and Write Zeroes limits.** The target reports them, and the NVMe bdev splits larger requests.

---
part: 2
class: sop-rows
---

# NVMe initiator

- **RDMA interrupt mode.** An application gets a qpair's file descriptor with `spdk_nvme_qpair_get_fd()` and waits for completions instead of polling.
- **Namespace scaling.** The base allocation per namespace is half its old size. When the controller lists the changed namespaces, only those are identified again.
- **Fewer locks in bdev_nvme.** `bdev_nvme` takes a lock in 9 places, down from 52 in v25.09.
- **Key Value command set.** Store, retrieve, delete, exist and list.

---
part: 2
class: sop-rows
---

# Hardware support

- **CUDA accel module.** Offloads XOR, fill and copy to NVIDIA GPUs.
- **AMD AE4DMA accel module.** Offloads memory copies to the AE4DMA engines of AMD Embedded EPYC processors.
- **AMD NTB driver.** Connects two EPYC hosts over PCIe. AE4DMA can copy data into the other host's memory.

---
part: 2
class: sop-rows
---

# For SPDK developers

- **RPC schema.** Now in YAML. It checks parameters and generates most decoders, the docs and the `rpc.py` help.
- **Changelog fragments.** API, ABI, RPC and major changes add an entry as a file in `changelog.d`. `check_format` fails when an ABI version changes without one.
- **Trace rework.** The trace file is now built from typed sections, so new data can be added. Tracepoints can be enabled by name, and `trace_clear` empties the history.
- **RPC batching.** Many RPCs go in one request and one round trip. `save_config --with-batches` keeps them batched for the next load.

---
part: 3
---

# Already in review

<p class="kicker">Large series on Gerrit add new backends, new modes and a new QoS.</p>

- RAID: Solidigm fixes races, teardown and superblock handling in bdev_raid, raid5f and raid1 ([47 changes](https://review.spdk.io/q/project:spdk%2Fspdk+owner:artur.paszkiewicz%40solidigm.com+status:open)).
- Interrupt mode for the [TCP initiator](https://review.spdk.io/q/project:spdk%2Fspdk+topic:%22TCP+Initiator+Interrupt+mode+support%22+status:open) (Dell), and [the SPDK initiator driving an interrupt-mode vfio-user target](https://review.spdk.io/q/project:spdk%2Fspdk+topic:vfio-user-initiator-intr-support+status:open) (Nutanix).
- SPDK without DPDK and rdma-core: an [`env_spdk`](https://review.spdk.io/q/project:spdk%2Fspdk+topic:env_spdk+status:open) environment, and [RDMA modules](https://review.spdk.io/q/project:spdk%2Fspdk+topic:rdma-modules+status:open) with pluggable backends (NVIDIA).
- NVMe/TCP over [XLIO](https://github.com/mellanox/libxlio), a userspace TCP stack: the `xlio` sock module is on master, and the initiator and target [read from its zero-copy receive buffers](https://review.spdk.io/q/project:spdk%2Fspdk+topic:xlio+status:open) (NVIDIA and Cisco).
- bdev QoS as [pluggable modules](https://review.spdk.io/c/spdk/spdk/+/29590), strict and burst, with [one QoS device shared by several bdevs](https://review.spdk.io/c/spdk/spdk/+/26286) (NVIDIA).

<p class="src">Open changes in spdk/spdk on review.spdk.io on 5 December 2026.</p>

---
part: 3
---

# On the meetup board

<p class="kicker">Topics proposed for this meetup, by area. The board stays open after it.</p>

<div class="sop-topics">
<div>
<p class="sop-topics-h">Interrupt mode</p>
<ul>
<li><a href="https://github.com/spdk/spdk.github.io/issues/39">TCP and RDMA initiators</a></li>
<li><a href="https://github.com/spdk/spdk.github.io/issues/38">Doorbell coalescing</a></li>
<li><a href="https://github.com/spdk/spdk.github.io/issues/55">Accel, malloc and vfio-user</a></li>
</ul>
</div>
<div>
<p class="sop-topics-h">NVMe driver</p>
<ul>
<li><a href="https://github.com/spdk/spdk.github.io/issues/44">Several SQs on one CQ</a></li>
<li><a href="https://github.com/spdk/spdk.github.io/issues/45">More usable PCIe queue depth</a></li>
<li><a href="https://github.com/spdk/spdk.github.io/issues/46">Payloads up to MDTS</a></li>
<li><a href="https://github.com/spdk/spdk.github.io/issues/40">Namespaces at scale</a></li>
</ul>
</div>
<div>
<p class="sop-topics-h">NVMe-oF target</p>
<ul>
<li><a href="https://github.com/spdk/spdk.github.io/issues/47">Reset on a timeout</a></li>
<li><a href="https://github.com/spdk/spdk.github.io/issues/48">Recovery on PCIe AER and DPC</a></li>
<li><a href="https://github.com/spdk/spdk.github.io/issues/37">Reservation passthrough</a></li>
<li><a href="https://github.com/spdk/spdk.github.io/issues/50">ANA states in saved config</a></li>
</ul>
</div>
</div>

<p class="src">Proposed topics on the <a href="https://github.com/orgs/spdk/projects/9">SPDK DevMeetup '26</a> board on 5 December 2026.</p>

---
part: 3
cards:
  - { n: 3, text: releases }
  - { n: 1780, text: commits }
  - { n: 105, text: authors }
  - { n: 47, text: first-time contributors }
---

# Thank you

<p class="kicker">105 authors, 47 of them new, made SPDK since v25.09.</p>

<Cards :cols="4" :items="$frontmatter.cards" />

<p class="sop-join"><b>Join us</b></p>

- [spdk.io](https://spdk.io): releases, blog posts and performance reports
- [Slack and the weekly community meeting](https://spdk.io/community/), open to everyone
- [GitHub](https://github.com/spdk/spdk) for issues, [review.spdk.io](https://review.spdk.io) for changes
- [LFX Crowdfunding](https://crowdfunding.linuxfoundation.org/initiatives/storage-performance-development-kit) to fund the project
