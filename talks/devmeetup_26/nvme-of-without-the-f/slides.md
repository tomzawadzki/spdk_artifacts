---
theme: ../../../theme
title: NVMe-oF without the F
author: Tomasz Zawadzki, Nutanix
mdc: true
defaults:
  class: middle
---

<Cover sub="Memory transports in the NVMe-oF target" />

---
part: 1
figure:
  tr: tcp
  host:
    title: Initiator, on another machine
    boxes:
      - [ application ]
      - [ NVMe-oF initiator, '`lib/nvme` or the Linux kernel' ]
      - [ TCP or RDMA transport ]
  target:
    title: SPDK target application
    boxes:
      - [ TCP or RDMA transport, '`lib/nvmf/tcp.c`, `rdma.c`' ]
      - [ '`lib/nvmf`', generic code of the target ]
      - [ bdev layer and a bdev module ]
  drive: NVMe drive
  link: [ network, one connection, for each queue ]
---

# A fabrics transport

<p class="kicker">A fabrics initiator reaches the target over a network.</p>

<Arch v-bind="$frontmatter.figure" />

---
part: 1
figure:
  tr: vfio-user
  host:
    title: QEMU, on the target's machine
    inner: virtual machine, the guest
    boxes:
      - [ application ]
      - [ NVMe driver, for a PCIe controller ]
      - [ vfio-user client, "QEMU's `vfio-user-pci`" ]
  target:
    title: SPDK target application
    boxes:
      - [ vfio-user transport, '`lib/nvmf/vfio_user.c`' ]
      - [ '`lib/nvmf`', generic code of the target ]
      - [ bdev layer and a bdev module ]
  drive: NVMe drive
  link: [ UNIX socket, 'register accesses,', memory maps ]
  mem: [ shared guest memory, queues and data ]
---

# A memory transport

<p class="kicker">A guest on the same machine keeps its queues and data in memory that the target maps.</p>

<Arch v-bind="$frontmatter.figure" />

---
part: 1
figure:
  tr: vfio-user
  host:
    title: SPDK application, same machine
    boxes:
      - [ bdev layer ]
      - [ '`bdev_nvme` module', '`lib/nvme` generic code' ]
      - [ vfio-user transport, '`nvme_vfio_user.c`' ]
  target:
    title: SPDK target application
    boxes:
      - [ vfio-user transport, '`lib/nvmf/vfio_user.c`' ]
      - [ '`lib/nvmf`', generic code of the target ]
      - [ bdev layer and a bdev module ]
  drive: NVMe drive
  link: [ UNIX socket, 'register accesses,', memory maps ]
  mem: [ shared hugepage memory, queues and data ]
---

# A memory transport without a guest

<p class="kicker">An SPDK application reaches the same target with the vfio-user transport of <code>lib/nvme</code>.</p>

<Arch v-bind="$frontmatter.figure" />

---
part: 1
clicks: 1
---

# Fabrics against memory

<div class="fig nm-vs" data-figure>
<div></div><div></div><div class="fig-bold fig-accent tr-tcp">Fabrics, such as TCP and RDMA</div><div class="fig-bold fig-accent tr-vfio-user" v-click="1">Memory, such as vfio-user</div>
<div class="nm-topic">a queue</div><div class="nm-tag">spec</div><div class="nm-cell tr-tcp">a connection, then a Connect command</div><div class="nm-cell tr-vfio-user" v-click="1">Create I/O SQ on the admin queue</div>
<div class="nm-tag nm-impl">SPDK</div><div class="nm-cell nm-impl tr-tcp">creates a controller or adds a qpair to it</div><div class="nm-cell nm-impl tr-vfio-user" v-click="1">vfio-user builds a Connect command</div>
<div class="nm-topic">a register</div><div class="nm-tag">spec</div><div class="nm-cell tr-tcp">Property Get or Property Set</div><div class="nm-cell tr-vfio-user" v-click="1">a load or a store in BAR0</div>
<div class="nm-tag nm-impl">SPDK</div><div class="nm-cell nm-impl tr-tcp">a table of properties, <code>nvmf_props</code></div><div class="nm-cell nm-impl tr-vfio-user" v-click="1">vfio-user builds a Property command</div>
<div class="nm-topic">data</div><div class="nm-tag">spec</div><div class="nm-cell tr-tcp">in messages, or by RDMA read and write</div><div class="nm-cell tr-vfio-user" v-click="1">PRP or SGL addresses in guest memory</div>
<div class="nm-tag nm-impl">SPDK</div><div class="nm-cell nm-impl tr-tcp">moves to or from buffers on the target</div><div class="nm-cell nm-impl tr-vfio-user" v-click="1">the target maps the guest's pages</div>
<div class="nm-topic">Host NQN</div><div class="nm-tag">spec</div><div class="nm-cell tr-tcp">a field of the Connect data</div><div class="nm-cell tr-vfio-user" v-click="1">no field for a Host NQN</div>
<div class="nm-tag nm-impl">SPDK</div><div class="nm-cell nm-impl tr-tcp">checked against the allowed hosts</div><div class="nm-cell nm-impl tr-vfio-user" v-click="1">an empty Host NQN, so allow any host</div>
</div>

---
part: 1
clicks: 3
---

# Four gaps in lib/nvmf

<p class="kicker">vfio-user works around four things lib/nvmf lacks, two of them by building fabrics commands.</p>

<div class="fig nm-flow" data-figure>
<div class="nm-row"><span></span><span class="fig-bold fig-muted">The guest</span><span></span><span class="fig-bold fig-accent">vfio-user today</span><span></span><span class="fig-bold fig-muted">The gap in <code>lib/nvmf</code></span></div>
<div class="nm-row"><i class="fig-n">1</i><span class="nm-box">writes Create I/O SQ</span><FlowArrow /><span class="nm-box nm-acc">builds a Connect command and sends it to itself</span><FlowArrow /><span class="nm-box nm-strong">Only a Connect command adds a qpair to a controller.</span></div>
<div class="nm-row" v-click="1"><i class="fig-n">2</i><span class="nm-box">reads or writes a register in BAR0</span><FlowArrow /><span class="nm-box nm-acc">builds a Property Get or Set command</span><FlowArrow /><span class="nm-box nm-strong">A guest register write reaches it only as Property Set.</span></div>
<div class="nm-row" v-click="2"><i class="fig-n">3</i><span class="nm-box">expects a PCIe controller</span><FlowArrow /><span class="nm-box nm-acc">rejects fabrics opcodes itself</span><FlowArrow /><span class="nm-box nm-strong">Identify, registers, Keep Alive and discovery treat memory like fabrics.</span></div>
<div class="nm-row" v-click="3"><i class="fig-n">4</i><span class="nm-box">brings no Host NQN</span><FlowArrow /><span class="nm-box nm-acc">leaves the Host NQN empty</span><FlowArrow /><span class="nm-box nm-strong">A Host NQN comes only from the Connect data.</span></div>
</div>

---
part: 2
clicks: 2
---

# Gap 1, a queue today

<p class="kicker">Today vfio-user turns Create I/O SQ into a Connect command that it sends to itself.</p>

<Seq class="seq" :pitch="30" :rows="[
  { f: 1, t: 'G', k: 'access', l: 'writes Create I/O SQ', h: 30 },
  { f: 'G', t: 3, k: 'access', l: 'reads it from the admin SQ', h: 30 },
  { f: 3, t: 4, l: '`spdk_nvmf_tgt_new_qpair()`', h: 30 },
  { f: 4, t: 3, k: 'later', l: 'op `poll_group_add()`', h: 30 },
  { note: 'builds a Connect command, sends it|to its own thread as a message', f: 3, t: 5, h: 48, at: 1 },
  { f: 3, t: 4, k: 'later', l: '`spdk_nvmf_request_exec()`', h: 30, at: 1 },
  { f: 4, t: 3, l: 'op `req_complete()`', h: 30, at: 1 },
  { note: 'reads the status of that command', f: 3, t: 5, h: 30, at: 1 },
  { f: 3, t: 'G', k: 'access', l: 'writes the completion', h: 30, at: 2 },
  { f: 'G', t: 1, k: 'access', l: 'reads it', h: 30, at: 2 }
]" :mem="[{ r: [0, 1], l: 'admin SQ' }, { r: [8, 9], l: 'admin CQ', at: 2 }]" />

---
part: 2
clicks: 2
---

# Gap 1, a queue with a call

<p class="kicker">One call adds the qpair to a poll group and to a controller, and calls back once.</p>

<Seq class="seq" :pitch="30" :rows="[
  { f: 1, t: 'G', k: 'access', l: 'writes Create I/O SQ', h: 30 },
  { f: 'G', t: 3, k: 'access', l: 'reads it from the admin SQ', h: 30 },
  { f: 3, t: 4, l: '`spdk_nvmf_subsystem_`|`attach_qpair()`', lx: 664, la: 'middle', h: 47, also: [{ note: 'proposed, names may change', f: 0, t: 2, idle: true }] },
  { f: 4, t: 3, l: 'op `poll_group_add()`, inside call 3', h: 30 },
  { note: '`lib/nvmf` checks the host and limits|and adds the qpair to the controller', f: 4, t: 5, h: 48, at: 1 },
  { f: 4, t: 3, k: 'later', l: 'calls back once, with 0 or an errno', h: 30, at: 1 },
  { h: 13 },
  { note: 'no Connect response to read', f: 3, t: 5, idle: true, h: 30, at: 1 },
  { f: 3, t: 'G', k: 'access', l: 'writes the completion', h: 30, at: 2 },
  { f: 'G', t: 1, k: 'access', l: 'reads it', h: 30, at: 2 }
]" :mem="[{ r: [0, 1], l: 'admin SQ' }, { r: [8, 9], l: 'admin CQ', at: 2 }]" />

---
part: 3
clicks: 2
---

# Gap 2, a register read today

<p class="kicker">Today vfio-user turns a BAR0 read into a Property Get command, on a request of the admin qpair.</p>

<Seq class="seq" :pitch="30" :rows="[
  { f: 2, t: 3, k: 'msg', l: 'region read of CSTS in BAR0', h: 30 },
  { note: 'takes a request of the admin qpair,|builds a Property Get command', f: 3, t: 5, h: 48, at: 1 },
  { f: 3, t: 4, l: '`spdk_nvmf_request_exec()`', h: 30, at: 1 },
  { note: 'runs `nvmf_property_get()`', f: 4, t: 5, h: 30, at: 1 },
  { f: 4, t: 3, l: 'op `req_complete()`', h: 30, at: 2 },
  { note: 'copies the value from the response', f: 3, t: 5, h: 30, at: 2 },
  { f: 3, t: 2, k: 'msg', l: 'reply, with the value', h: 30, at: 2 }
]" />

---
part: 3
clicks: 2
---

# Gap 2, registers with calls and an op

<p class="kicker">The transport calls lib/nvmf for a register access, and lib/nvmf reports an enable through an op.</p>

<Seq class="seq" :pitch="30" :rows="[
  { f: 2, t: 3, k: 'msg', l: 'region read of CSTS in BAR0', h: 30 },
  { f: 3, t: 4, l: '`spdk_nvmf_ctrlr_read_reg()`', h: 30, also: [{ note: 'proposed, names may change', f: 0, t: 2, idle: true }] },
  { note: 'returns the value at once,|with no request and no command', f: 4, t: 5, h: 48 },
  { h: 30 },
  { f: 3, t: 2, k: 'msg', l: 'reply, with the value', h: 30 },
  { f: 2, t: 3, k: 'msg', l: 'region write, CC.EN = 1', h: 30, at: 1 },
  { f: 3, t: 4, l: '`spdk_nvmf_ctrlr_write_reg()`', h: 30, at: 1 },
  { f: 4, t: 3, l: 'op `ctrlr_event()`, enable', h: 30, at: 2 },
  { note: 'sets CSTS.RDY, or CSTS.CFS on error', f: 4, t: 5, h: 30, at: 2 },
  { f: 3, t: 2, k: 'msg', l: 'reply', h: 30, at: 2 }
]" />

---
part: 4
clicks: 2
---

# Gap 3, answers by transport type

<p class="kicker">Four answers should differ between fabrics and memory, and today none does.</p>

<div class="fig nm-type" data-figure>
<div class="nm-rule" v-click="1">Proposed: <code>lib/nvmf</code> checks <code>spdk_nvme_trtype_is_fabrics()</code></div>
<div class="nm-col tr-tcp"><span class="fig-bold fig-accent">A fabrics controller gets</span><span class="nm-box">the Fabrics fields of Identify</span><span class="nm-box nm-gone restyle" v-click="1">AQA, ASQ and ACQ</span><span class="nm-box">Keep Alive</span><span class="nm-box">its listener in the discovery log</span></div>
<div class="nm-col tr-vfio-user"><span class="fig-bold fig-accent">A memory controller gets</span><span class="nm-box nm-gone restyle" v-click="1">the Fabrics fields of Identify</span><span class="nm-box">AQA, ASQ and ACQ</span><span class="nm-box nm-gone restyle" v-click="1">Keep Alive</span><span class="nm-box nm-gone restyle" v-click="1">its listener in the discovery log</span></div>
</div>

<ul v-click="2" class="mt-ask">
  <li><b>AQA, ASQ and ACQ.</b> A PCIe driver writes the admin queue sizes to AQA and their addresses in memory to ASQ and ACQ. On fabrics, Connect creates the admin queue, so the specification reserves them.</li>
  <li><b>Keep Alive.</b> A fabrics target needs it to notice an initiator it lost when the network did not close the connection. <span style="white-space: nowrap">vfio-user</span> sees a guest leave when the UNIX socket of its QEMU closes.</li>
</ul>

---
part: 5
clicks: 3
figure:
  panel: allowed hosts
  rows:
    - {
        tr: tcp,
        from: TCP initiator,
        link: Connect with its Host NQN,
        to: TCP listener,
        check: [ checks the Host NQN ]
      }
    - {
        from: QEMU guest,
        link: 'UNIX socket, no Host NQN',
        to: vfio-user listener,
        check: [ 'empty Host NQN,', needs allow any host ],
        open: true
      }
  marks:
    - { on: to, n: a, at: 1 }
    - { on: check, n: b, at: 2 }
    - { on: link, n: c, at: 3 }
---

# Gap 4, a guest with no Host NQN

<p class="kicker">A guest sends no Host NQN, so who tells the target which host it is?</p>

<Identity v-bind="$frontmatter.figure" />

<div style="margin-top: 214px">
<ul class="mt-ask">
  <li v-click="1"><b>Option a, recommended.</b> The operator sets <code>hostnqn</code> on the vfio-user listener, and the target uses it for the guest on that socket. Another memory transport adds an option of its own.</li>
  <li v-click="2"><b>Option b.</b> The operator adds a host to the subsystem and names the vfio-user socket in that entry.</li>
  <li v-click="3"><b>Option c.</b> The target derives a Host NQN from the socket path. The operator configures nothing.</li>
</ul>
</div>

---
part: 6
clicks: 3
---

# What vfio_user.c uses that is not public

<p class="kicker">Gaps 1 and 2 remove two private uses. Three need a new public call, and the rest have one already.</p>

<table class="mt-where">
  <thead><tr><th>Private use at master</th><th>What replaces it</th></tr></thead>
  <tbody>
    <tr v-click="1"><td><code>nvmf_subsystem_gen_cntlid()</code></td><td>gap 1, <code>lib/nvmf</code> allocates the controller ID</td></tr>
    <tr v-click="1"><td>Property commands</td><td>gap 2, the register calls</td></tr>
    <tr v-click="2"><td><code>nvmf_ctrlr_set_fatal_status()</code></td><td>new, a public call that sets CSTS.CFS</td></tr>
    <tr v-click="2"><td><code>nvmf_ctrlr_abort_request()</code></td><td>new, a public form that TCP and RDMA call too</td></tr>
    <tr v-click="2"><td><code>ns->desc</code>, for the data length of a command</td><td>new, a public helper for that length</td></tr>
    <tr v-click="3"><td><code>nvmf_subsystem_get_ctrlr()</code></td><td>vfio-user checks its own state</td></tr>
    <tr v-click="3"><td><code>ctrlr->vcprop</code>, <code>_nvmf_subsystem_get_ns()</code>, <code>ns->bdev</code>, <code>ctrlr->subsys</code>, <code>ctrlr->cntlid</code>, <code>nvmf_qpair_is_admin_queue()</code></td><td>public functions and fields that exist today</td></tr>
  </tbody>
</table>

---
part: 6
clicks: 5
---

# What changes where


<div class="fig nm-map" data-figure>
<div class="nm-side">
<div class="nm-box"><b>TCP, RDMA, FC</b><span class="nm-it" v-click="1"><i class="fig-n">1</i>what a fabrics initiator sees</span><span class="nm-it" v-click="5"><i class="fig-n">5</i>public Abort, TCP and RDMA</span></div>
<div class="nm-box"><b>RPC and saved config</b><span class="nm-it" v-click="4"><i class="fig-n">4</i><code>hostnqn</code> of a vfio-user listener</span></div>
<div class="nm-box"><b>tests and docs</b><span class="nm-it" v-click="2"><i class="fig-n">2</i><code>deprecation.md</code></span></div>
</div>
<div class="nm-stack"><span class="fig-bold fig-muted">SPDK target application</span>
<div class="nm-box nm-acc"><b>vfio-user transport, <code>vfio_user.c</code></b><span class="nm-it" v-click="2"><i class="fig-n">2</i>no Connect command</span><span class="nm-it" v-click="3"><i class="fig-n">3</i>no Property command</span><span class="nm-it" v-click="4"><i class="fig-n">4</i><code>hostnqn</code> listener option</span><span class="nm-it" v-click="5"><i class="fig-n">5</i>no private include</span></div>
<div class="nm-box"><b>public header, <code>spdk/nvmf_transport.h</code></b><span class="nm-it" v-click="2"><i class="fig-n">2</i>attach call</span><span class="nm-it" v-click="3"><i class="fig-n">3</i>register calls, <code>ctrlr_event</code> op</span><span class="nm-it" v-click="5"><i class="fig-n">5</i>fatal status, Abort, data length</span></div>
<div class="nm-box nm-strong"><b><code>lib/nvmf</code>, generic code</b><span class="nm-it" v-click="1"><i class="fig-n">1</i>answers by transport type</span><span class="nm-it" v-click="2"><i class="fig-n">2</i>a qpair without Connect</span><span class="nm-it" v-click="3"><i class="fig-n">3</i>register functions</span></div>
</div>
<div class="nm-order"><span><i class="fig-n">1</i>transport type</span><FlowArrow /><span><i class="fig-n">2</i>queues</span><FlowArrow /><span><i class="fig-n">3</i>registers</span><FlowArrow /><span><i class="fig-n">4</i>Host NQN</span><FlowArrow /><span><i class="fig-n">5</i>public header</span></div>
</div>

---
part: 6
---

# Takeaways

<p class="kicker">A memory transport can add queues and reach registers without building fabrics commands.</p>

<ul>
  <li>Today vfio-user builds Connect and Property commands that no guest sent.</li>
  <li>An attach call would replace the Connect command.</li>
  <li>Register calls would replace the Property commands.</li>
  <li><code>lib/nvmf</code> would answer Identify, registers, Keep Alive and discovery by transport type.</li>
  <li>The target needs another source for a guest's Host NQN.</li>
</ul>

<p class="so">Writing a transport of your own, memory or not?</p>
