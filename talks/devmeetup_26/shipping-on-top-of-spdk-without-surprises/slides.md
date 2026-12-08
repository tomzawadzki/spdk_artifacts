---
theme: ../../../theme
title: Shipping on top of SPDK without surprises
author: Tomasz Zawadzki, Nutanix
defaults:
  class: middle
---

<Cover />

---
part: 1
figure:
  top: nvme
  direct: [keyring, sock, trace]
  side: dma
  across: [1, 2]
  group: json, jsonrpc, rpc
  groupName: [JSON_LIBS, 3 libraries for JSON-RPC]
  base: log, util
  baseNote: every library above links log, and all but dma link util
---

# The NVMe driver alone

<p class="kicker">With the default options, the NVMe driver pulls in nine more SPDK libraries, three of them for JSON-RPC.</p>

<NvmeDeps v-bind="$frontmatter.figure" />

- Show of hands: which parts do you take, and which do you build only because you have to?

<p class="src">DEPDIRS-nvme, -keyring, -sock, -trace in mk/spdk.lib_deps.mk at spdk <a href="https://github.com/spdk/spdk/commit/cbc0971ed8">cbc0971ed8</a>, default options (RDMA, vfio-user and XLIO off), without the env library the application also links; <code>pkg-config --libs spdk_nvme spdk_env_dpdk</code> prints the link line, doc/pkgconfig.md.</p>

---
part: 1
---

# What this talk asks

<p class="kicker">SPDK's rules for dependencies and for release branches are comments and habits. Should we write them down and check them?</p>

- Dependencies: should the rule become a file that CI checks?
- Release branches: what does an LTS branch take besides fixes?
- SO versions: does anyone need the minor version in the soname?

---
part: 1
---

# Building less

<p class="kicker">Each release since v26.01 lets you build less of SPDK and of its submodules.</p>

| Since | What changed |
|---|---|
| v26.01 | `dpdkbuild` names the DPDK libraries to build. `sock` no longer depends on `thread`. |
| v26.05 | `--with-isal=DIR` uses an external ISA-L. |
| v26.09 | `--without-vmd`, `--without-isal-crypto`. |
| master | `--without-isal`. `vfiouserbuild` builds libvfio-user without its samples and tests. |
| in review | `env_spdk`, an env without DPDK, and RDMA modules that compile without rdma-core (Ben Walker). |

<p class="src">spdk <a href="https://github.com/spdk/spdk/commit/1e9310b851">1e9310b851</a>, <a href="https://github.com/spdk/spdk/commit/c26da64fef">c26da64fef</a>, <a href="https://github.com/spdk/spdk/commit/d715084529">d715084529</a>, <a href="https://github.com/spdk/spdk/commit/6f02d8f7fe">6f02d8f7fe</a>, <a href="https://github.com/spdk/spdk/commit/429598cbeb">429598cbeb</a>, <a href="https://github.com/spdk/spdk/commit/fcee744585">fcee744585</a>, <a href="https://github.com/spdk/spdk/commit/ad796e0b1e">ad796e0b1e</a>; Gerrit topics <a href="https://review.spdk.io/q/topic:env_spdk">env_spdk</a> and <a href="https://review.spdk.io/q/topic:rdma-modules">rdma-modules</a>.</p>

---
part: 2
figure:
  caption: The first 8 of 11 groupings in lib/, in file order, named here. Each
    arrow breaks the rule.
  rows:
    - { n: 'no deps', text: 'log, env_ocf, rte_vhost' }
    - { n: 'env', key: env_dpdk, next: true }
    - {
        n: 'drivers',
        key: sock,
        key2: util,
        source: true,
        text: 'dma, vmd and 7 more'
      }
    - { n: 'core', key: thread, source: true, text: 'json, keyring and 4 more' }
    - { n: 'nvme', key: nvme, source: true, text: 'xlio' }
    - { n: 'storage', key: blob, source: true, text: 'accel, jsonrpc, virtio' }
    - { n: 'rpc, lvol', text: 'rpc, lvol' }
    - { n: 'trace', key: trace, target: true, text: 'net, notify' }
---

# The rule today

<p class="kicker">The dependency rule is a comment in <code>mk/spdk.lib_deps.mk</code>. The file breaks it, and no check notices.</p>

<LayerBreaks v-bind="$frontmatter.figure" />


- `check_so_deps` checks symbols in CI builds, not which dependencies are allowed.

---
part: 2
---

# What a check finds

<p class="kicker">A trial checker found exports with no definition, one of them since 2018, and dependencies that no check reads.</p>

| Finding | On master |
|---|---|
| A version script lists a function that no source defines | `spdk_vhost_shutdown_cb`, still declared in `vhost.h`, has no definition since 2018. Seven in `spdk_fsdev.map` never had one. |
| A subsystem dependency is missing from `DEPDIRS` | `event_vhost_blk` depends on the `bdev` subsystem and does not list `event_bdev` |
| A denied dependency is declared | `DEPDIRS-nvme` adds `thread` when XLIO is on, and the common CI jobs never build XLIO |

<p class="src">lib/fsdev/spdk_fsdev.map, lib/vhost/spdk_vhost.map, module/event/subsystems/vhost_blk/vhost_blk.c and mk/spdk.lib_deps.mk at spdk <a href="https://github.com/spdk/spdk/commit/cbc0971ed8">cbc0971ed8</a>; <a href="https://github.com/spdk/spdk/commit/3fb4bc717b">3fb4bc717b</a> removed the vhost definition, <a href="https://github.com/spdk/spdk/commit/ec72419e60">ec72419e60</a> added the XLIO line; change <a href="https://review.spdk.io/c/spdk/spdk/+/29052">29052</a>, in review, drops the fsdev names.</p>

---
part: 2
---

# A policy file

<p class="kicker">Should the rule become a file that CI checks?</p>

- Ways to write it down: a file that a script checks, a directory layout that shows which library may use which, or include checks in CI.
- A proposal, `mk/spdk.dep_policy`, puts each library in a group. A library would use only its own group, and each exception would need a reason.
- A `deny` line would forbid a dependency on a group. The NVMe driver would never reach `thread`, not even through `sock`, which it uses for TCP. A commit removed `sock`'s dependency on `thread`, and nothing keeps it out.

<p class="src">spdk <a href="https://github.com/spdk/spdk/commit/c26da64fef">c26da64fef</a>; change <a href="https://review.spdk.io/c/spdk/spdk/+/29632">29632</a>, in review, checks the functions of a library against its version script.</p>

---
part: 3
---

# What an LTS branch promises

<p class="kicker"><code>doc/releases.md</code> promises a support period, the same ABI and a running CI. It says nothing about submodules on the branch.</p>

- An LTS release is supported until the next LTS, and a patch release keeps the ABI.
- A fix "may be backported" under three conditions: a user asks on the issue, the patch has a `YY.MM` hashtag, and the fix needs no ABI break.
- The branch is maintained by "keeping SPDK-CI running on that branch". Patch releases come "on a case-by-case basis".

<p class="src"><a href="https://github.com/spdk/spdk/blob/master/doc/releases.md">doc/releases.md</a>, sections Cadence, Version format, Bug reports and backporting, Until End of Life.</p>

---
part: 3
---

# What the branches took

<p class="kicker">v26.01.x moved no submodule. v24.01.x moved two. No document says which is the rule.</p>

- v26.01.x has 11 backports since the release: 3 build fixes for GCC 15 and clang, 6 test fixes and 2 Python Makefile fixes.
- v26.09.x has none so far.
- v24.01.x moved DPDK, for FreeBSD 14 among other fixes, and ISA-L.
- What does an LTS branch take besides fixes: new compilers and distros, submodule updates?

<p class="src"><a href="https://github.com/spdk/spdk/commits/v26.01.x">v26.01.x</a> at <a href="https://github.com/spdk/spdk/commit/6e7757de2f">6e7757de2f</a>, since v26.01; <a href="https://github.com/spdk/spdk/commits/v24.01.x">v24.01.x</a>: <a href="https://github.com/spdk/spdk/commit/3c767cabe1">3c767cabe1</a>, <a href="https://github.com/spdk/spdk/commit/a1e382d771">a1e382d771</a>.</p>

---
part: 3
figure:
  rows:
    - label: 'Today: the soname has the major and the minor version'
      fail: true
      boxes:
        - [A v26.05 application needs, libspdk_log.so.9.0]
        - [v26.09 installs, libspdk_log.so.9.1]
        - ['It does not start:', relink it]
    - label: 'With change 29175, in review, on both sides: the soname has the major version only'
      proposed: true
      boxes:
        - [An application then needs, libspdk_log.so.9]
        - [v26.09 would install the link, libspdk_log.so.9]
        - ['It starts:', no relink]
---

# SO versions

<p class="kicker">Apart from the bump after each LTS, few libraries change SO version. With today's soname, each change still means a relink.</p>

- After each LTS every library gets a new major version: all 99 in v26.05. Otherwise few change: 7 of 96 in v26.01 (4 major, 3 minor), 6 of 99 in v26.09 (4 major, 2 minor), one of them `log`.

<SonameBreak v-bind="$frontmatter.figure" />

- Does anyone need the minor version in the soname? If not, change 29175 (Seth Howell) can go in.

<p class="src">SO_VER and SO_MINOR in the lib/ and module/ Makefiles of each tag against the tag before, libraries both tags have; spdk <a href="https://github.com/spdk/spdk/commit/2fb71c7837">2fb71c7837</a>; mk/spdk.lib.mk SO_SUFFIX, mk/spdk.common.mk --soname; change <a href="https://review.spdk.io/c/spdk/spdk/+/29175/4">29175</a>.</p>

---
part: 4
---

# Still open

<p class="kicker">SPDK's rules for dependencies and for release branches are comments and habits. Write them down and check them.</p>

- Should the dependency rule become a file that CI checks?
- What does an LTS branch take besides fixes: new compilers and distros, submodule updates?
- Does anyone need the minor version in the soname? If not, change 29175 can go in.
