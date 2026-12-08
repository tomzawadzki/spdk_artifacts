---
theme: ../../../theme
title: Run CI before it runs you
author: Tomasz Zawadzki, Nutanix
defaults:
  class: middle
---

<Cover />

---
part: 1
---

# SPDK CI on your account

<p class="kicker">Is a −1 from a common job yours? A fork of spdk-ci runs the same 22 common jobs and can tell you.</p>

<img class="fig-img" src="/shots/common-tests.png" alt="A run of SPDK per-patch common tests on a fork, on master: 21 of the 22 common jobs passed and iscsi-vm-autotest failed" style="max-width: 884px; max-height: 250px">

- One run of a fork on master: 21 jobs passed, `iscsi-vm-autotest` failed, with no change on top.
- CI votes on one run of each job. Your fork runs one job up to 256 times, on one checkout.

<p class="src">Run <a href="https://github.com/tomzawadzki/spdk-ci/actions/runs/47954064827">47954064827</a> on tomzawadzki/spdk-ci; spdk-ci <a href="https://github.com/spdk/spdk-ci#running-common-jobs-from-a-fork">README.md, "Running common jobs from a fork"</a>, <a href="https://github.com/spdk/spdk-ci/blob/main/.github/common-jobs.json">common-jobs.json</a>, <a href="https://github.com/spdk/spdk-ci/blob/main/.github/workflows/spdk-common-tests.yml">spdk-common-tests.yml</a>.</p>

---
part: 1
---

# What you leave with today

<p class="kicker">You fork spdk-ci, start its image builds now, and run a job on a patch set before the end.</p>

<SetupSteps />

<div style="margin-top: 170px">
<ol>
  <li>Part 1: fork spdk-ci, build the VM images, about 40 minutes, then the container image, about 20 minutes, and make its package public.</li>
  <li>Part 2: run tests on your fork. Your first run, how a common job runs, how to repeat one, then your own runners and your agents.</li>
</ol>
</div>

<p class="src">spdk-ci <a href="https://github.com/spdk/spdk-ci#running-common-jobs-from-a-fork">README.md, "Running common jobs from a fork"</a>; build times are the author's estimate.</p>

---
part: 1
---

# Fork and build the VM images

<p class="kicker">Start both VM image builds now. <code>fedora_43</code> takes about 40 minutes, <code>freebsd_14</code> less.</p>

<SetupSteps current="vm" />

<div style="margin-top: 170px">
<ol>
  <li>Fork spdk/spdk-ci and keep the name <code>spdk-ci</code>. The container jobs pull <code>ghcr.io/&lt;you&gt;/spdk-ci</code>.</li>
  <li>On the fork's Actions tab, enable workflows.</li>
  <li>Run "SPDK-CI build VM image" with <code>distro</code> set to <code>fedora_43</code>, and again with <code>freebsd_14</code>, which only <code>freebsd-vm-autotest</code> uses.</li>
</ol>
</div>

<p class="src">spdk-ci <a href="https://github.com/spdk/spdk-ci#running-common-jobs-from-a-fork">README.md</a>, <a href="https://github.com/spdk/spdk-ci/blob/main/.github/workflows/build_qcow2.yml">build_qcow2.yml</a>, <a href="https://github.com/spdk/spdk-ci/blob/main/.github/common-jobs.json">common-jobs.json</a>, <a href="https://github.com/spdk/spdk-ci/blob/main/.github/scripts/prepare_common_jobs.sh">prepare_common_jobs.sh</a>.</p>

---
part: 1
---

# Build the container image

<p class="kicker">When the <code>fedora_43</code> VM image is built, build the container image from it.</p>

<SetupSteps current="docker" />

<div style="margin-top: 170px">
<ol>
  <li>Wait until the <code>fedora_43</code> run lists the <code>vm-image-fedora_43_x86_64</code> artifact.</li>
  <li>Run "SPDK-CI build Docker image" for <code>fedora_43</code>, with <code>push_to_registry</code> checked. It is off by default.</li>
  <li>It pushes <code>ghcr.io/&lt;you&gt;/spdk-ci:fedora_43</code>, the image the 12 container jobs run in.</li>
</ol>
<img class="fig-img" src="/shots/vm-build.png" alt="A finished fedora_43 VM image build: Success, total duration 40 minutes 48 seconds, build-qcow2 (fedora_43) 36 minutes 45 seconds" style="max-width: 500px; max-height: 100px">
</div>

<p class="src">spdk-ci <a href="https://github.com/spdk/spdk-ci/blob/main/.github/workflows/build_docker.yml">build_docker.yml</a>, <a href="https://github.com/spdk/spdk-ci/blob/main/.github/scripts/prepare_common_jobs.sh">prepare_common_jobs.sh</a>, <a href="https://github.com/spdk/spdk-ci/blob/main/.github/common-jobs.json">common-jobs.json</a>; VM image build run <a href="https://github.com/tomzawadzki/spdk-ci/actions/runs/47875825218">47875825218</a>.</p>

---
part: 1
---

# Make the package public

<p class="kicker">When the container build is done, make its package public, or the container jobs can't pull it.</p>

<SetupSteps current="package" />

<div style="margin-top: 170px">
<ul>
  <li>GitHub creates a new package private. Set the visibility of <code>spdk-ci</code> to public in its package settings.</li>
  <li>The container jobs pull it without credentials.</li>
  <li>The VM jobs don't use it. They run in <code>ghcr.io/refenv/cijoe-docker</code> and boot the VM image.</li>
</ul>
<img class="fig-img" src="/shots/docker-build.png" alt="A finished container image build: Success, total duration 14 minutes 34 seconds, build-docker 14 minutes 17 seconds" style="max-width: 500px; max-height: 100px">
</div>

<p class="src">spdk-ci <a href="https://github.com/spdk/spdk-ci#running-common-jobs-from-a-fork">README.md</a>, <a href="https://github.com/spdk/spdk-ci/blob/main/.github/scripts/prepare_common_jobs.sh">prepare_common_jobs.sh</a>; container image build run <a href="https://github.com/tomzawadzki/spdk-ci/actions/runs/47929493640">47929493640</a>.</p>

---
part: 1
---

# End of part 1

<p class="kicker">The images take about an hour to build. Part 2 starts when they are done.</p>

<SetupSteps current="package" />

<div style="margin-top: 170px">
<ul>
  <li>The VM image builds take about 40 minutes. They run on GitHub-hosted runners, not on your machine.</li>
  <li>When the <code>fedora_43</code> run lists <code>vm-image-fedora_43_x86_64</code>, check back and start the container build. It takes about 20 minutes.</li>
  <li>Then make the package public. Part 2 starts with your first run.</li>
</ul>
</div>

<p class="src">Build times are the author's estimate. One run each on a fork: VM image <code>fedora_43</code> <a href="https://github.com/tomzawadzki/spdk-ci/actions/runs/47875825218">40 min 48 s</a>, container image <a href="https://github.com/tomzawadzki/spdk-ci/actions/runs/47929493640">14 min 34 s</a>.</p>

---
part: 2
---

# Your first run

<p class="kicker">With the images built, one form starts any of the 22 jobs on a Gerrit patch set or on master.</p>

<SetupSteps current="run" />

<div style="margin-top: 170px">
<ul>
  <li>Pick a short <code>job</code>, such as <code>check-format-container-autotest</code>. Paste a patch set as <code>gerrit_ref</code>, or leave it empty to test master.</li>
</ul>
<RunForm />
</div>

<p class="src">spdk-ci <a href="https://github.com/spdk/spdk-ci/blob/main/.github/workflows/spdk-common-tests.yml">spdk-common-tests.yml</a>, <a href="https://github.com/spdk/spdk-ci#running-common-jobs-from-a-fork">README.md</a>; the form is drawn from the workflow's inputs, since GitHub shows it only to a signed-in user who can run workflows.</p>

---
part: 3
---

# Common jobs and community CI

<p class="kicker">Your fork runs the 22 common jobs. It doesn't run community CI.</p>

<CiWorkflows />

<div style="margin-top: 240px">
<ul>
  <li>The common jobs run on GitHub-hosted runners: 10 VM jobs and 12 container jobs.</li>
  <li>HPE, NVIDIA and Unvertical run on self-hosted runners, and the webhook handler starts them only in spdk/spdk-ci.</li>
  <li>Gerrit events reach spdk/spdk-ci only. On your fork, you start each test run yourself.</li>
</ul>
</div>

<p class="src">spdk-ci <a href="https://github.com/spdk/spdk-ci/blob/main/.github/common-jobs.json">common-jobs.json</a>, <a href="https://github.com/spdk/spdk-ci/blob/main/.github/workflows/gerrit-webhook-handler.yml">gerrit-webhook-handler.yml</a>, <a href="https://github.com/spdk/spdk-ci/blob/main/infra/forwarder/forwarder.py">infra/forwarder/forwarder.py</a>.</p>

---
part: 3
---

# Inside one common job

<p class="kicker">The job name picks a step of <code>autorun.yaml</code>, and the step runs SPDK's own scripts.</p>

| | VM job | Container job |
|---|---|---|
| Jobs | 10 | 12 |
| Runs in | `cijoe-docker`, which boots your VM image in QEMU | your `spdk-ci:fedora_43` container |
| Runs | `autorun.sh` in the guest, with the job's conf file | one build or check step; vfio-user runs `autorun.sh` |

- 20 jobs have a conf file of their own name in `cijoe/configs/autorun_configs`. The doc and build-files jobs use `empty.conf`.
- You can pass a VM job's conf file to `autorun.sh` on your own machine. It expects the devices that the VM emulates.

<p class="src">spdk-ci <a href="https://github.com/spdk/spdk-ci/blob/main/cijoe/workflows/autorun.yaml">cijoe/workflows/autorun.yaml</a>, <a href="https://github.com/spdk/spdk-ci/tree/main/cijoe/configs/autorun_configs">cijoe/configs/autorun_configs</a>, <a href="https://github.com/spdk/spdk-ci/blob/main/.github/scripts/prepare_common_jobs.sh">prepare_common_jobs.sh</a>, <a href="https://github.com/spdk/spdk-ci/blob/main/.github/workflows/spdk-common-tests.yml">spdk-common-tests.yml</a>.</p>

---
part: 3
---

# Your fork is public

<p class="kicker">A public fork costs nothing to run, and everything it runs is public.</p>

| What | On your fork |
|---|---|
| Logs and artifacts | public, with the SPDK tree each run tested as `repo-spdk` |
| The `spdk-ci` package | public, so that the container jobs can pull it |
| VM image artifacts | expire after 90 days, unless the weekly "Reupload qcow2 vm images" renews them |

---
part: 4
---

# When you need your own runs

<p class="kicker">Every time, you ask whether it fails without your change.</p>

| You have | Run | Compare with |
|---|---|---|
| A CI -1 you doubt | the failed job on your patch set | the same job on master |
| A series of your own | the jobs it touches, before review | the same jobs on master |
| A change to spdk-ci | the jobs from a branch of your fork | the same jobs from main |



- "Use workflow from" on the Run workflow form picks the spdk-ci branch.

---
part: 4
---

# Repeat one job

<p class="kicker"><code>repeat</code> runs one job up to 256 times on one checkout. Each run is a sample.</p>

<RepeatSamples />

<ul>
  <li><code>repeat</code> needs one selected <code>job</code>. All samples share one container digest and, for VM jobs, one VM image.</li>
  <li><code>max_parallel</code>, 1 to 20, caps how many samples run at once. <code>fail_fast</code> is off by default, so a failure cancels no other sample.</li>
  <li>If each sample fails with an independent 2.5% chance, as 5 in 200 did here, 20 samples all pass about 60% of the time.</li>
</ul>

---
part: 4
---

# Reading the samples

<p class="kicker">The run summary lists what every sample shared, and each sample keeps its own logs.</p>

<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem; align-items: start">
<table>
<thead><tr><th colspan="2">Summary of run 45642650473</th></tr></thead>
<tbody>
<tr><td>Samples</td><td>5</td></tr>
<tr><td>Maximum parallelism</td><td>5</td></tr>
<tr><td>Fail fast</td><td>false</td></tr>
<tr><td>Container</td><td><code>cijoe-docker:v0.9.54@sha256:3a2b…</code></td></tr>
<tr><td>VM artifact</td><td>14719203101</td></tr>
</tbody>
</table>
<img class="fig-img" src="/shots/run-artifacts.png" alt="The artifacts of run 45642650473: names end in -r1-a1, -r2-a1 and so on, one per sample and attempt" style="max-width: 430px; max-height: 250px">
</div>

- Each sample is a job named `<job> sample <n>`. Its artifact names end in `-r<sample>-a<attempt>`. A failed VM job also uploads the guest serial console, when QEMU wrote one.
- A rerun gets a new attempt number, so its logs never replace those of the first failure. The summary shows when you are signed in to GitHub.

<p class="src">spdk-ci <a href="https://github.com/spdk/spdk-ci/blob/main/.github/workflows/spdk-common-tests.yml">spdk-common-tests.yml</a>, commits <a href="https://github.com/spdk/spdk-ci/commit/1c306d9">1c306d9</a>, <a href="https://github.com/spdk/spdk-ci/commit/f82f1c0">f82f1c0</a> and <a href="https://github.com/spdk/spdk-ci/commit/25f9514">25f9514</a>; run <a href="https://github.com/tomzawadzki/spdk-ci/actions/runs/45642650473">45642650473</a>, job "Record selected job inputs".</p>

---
part: 5
---

# A fork or your own machine

<p class="kicker">A fork run answers "does it fail in CI". A local run answers "does it fail on my hardware".</p>

| | Your fork | Your own machine |
|---|---|---|
| CPUs | 4 on a GitHub-hosted runner | all of yours |
| Devices | NVMe devices that QEMU emulates | your real devices too |
| One job | stops after 60 minutes | no limit |
| Setup | part 1 of this talk | `pkgdep.sh` and `autotest_setup.sh` |

- A VM job gives its guest 8 vCPUs on those 4 CPUs.

---
part: 5
---

# Attach your own runner

<p class="kicker">On your fork, a workflow can run on a self-hosted runner of yours. <code>bare_autorun</code> is the job to copy.</p>

<div class="cols" style="grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr)">
<div>
<ul>
  <li>Give the runner a label, and name it in <code>runs-on</code>.</li>
  <li>Use it for RDMA NICs, physical NVMe devices, or your own distro or kernel.</li>
</ul>
</div>
<div>

```yaml
bare_autorun:
  # ... requires the enviroment to be
  # already prepared from pkgdep.sh and autotest_setup.sh.
  runs-on: example_runner
  ...
  steps:
  ...
  - name: Checkout SPDK repo from Gerrit
    uses: ./.github/actions/checkout_gerrit
  ...
  - name: autorun_unittest
    run: |
      mkdir -p ./output/unittest
      echo "SPDK_TEST_UNITTEST=1" > ./auto.conf
      output_dir=./output/unittest ./spdk/autorun.sh ./auto.conf
```

</div>
</div>

<p class="src">spdk-ci <a href="https://github.com/spdk/spdk-ci/blob/main/.github/workflows/example-runners.yml">example-runners.yml</a>, and the same pattern in community CI, <a href="https://github.com/spdk/spdk-ci/blob/main/.github/workflows/hpe-nvmf.yml">hpe-nvmf.yml</a>.</p>

---
part: 5
---

# From your runner to community CI

<p class="kicker">A runner in community CI runs Gerrit patches from any contributor.</p>

<ul>
  <li>Give each job a clean environment. GitHub has ephemeral runners, which take one job each.</li>
  <li>Attaching a runner to spdk/spdk-ci is a privileged operation. Ask on #spdk-ci.</li>
</ul>

<p class="src">spdk-ci <a href="https://github.com/spdk/spdk-ci#community-ci-workflows">README.md, "Community CI Workflows"</a>, <a href="https://github.com/spdk/spdk-ci/blob/main/.github/workflows/gerrit-webhook-handler.yml">gerrit-webhook-handler.yml</a>; GitHub <a href="https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions#hardening-for-self-hosted-runners">hardening for self-hosted runners</a>.</p>

---
part: 6
---

# Your agents can use it too

<p class="kicker">An agent starts, waits for and reads a fork run with <code>gh</code>.</p>

```bash
repo=you/spdk-ci   # your fork
gh workflow run spdk-common-tests.yml --repo "$repo" \
  -f job=nvmf-tcp-vm-autotest -f repeat=20 -f max_parallel=5 \
  -f gerrit_ref=refs/changes/45/12345/2   # prints the run URL
run_id=...         # the number at the end of that URL
gh run watch "$run_id" --repo "$repo"
gh run download "$run_id" --repo "$repo"
```

- The `triage-ci-failure` skill in the SPDK repository starts from a Gerrit change and reads spdk/spdk-ci. It doesn't read a fork run yet.

<p class="src">spdk-ci <a href="https://github.com/spdk/spdk-ci#running-common-jobs-from-a-fork">README.md</a> (<code>gh workflow run</code>); GitHub CLI <a href="https://cli.github.com/manual/gh_run">gh run</a>; spdk <a href="https://github.com/spdk/spdk/tree/master/.agents/skills/triage-ci-failure">.agents/skills/triage-ci-failure</a>.</p>

---
part: 6
---

# Takeaways

<p class="kicker">Your fork of spdk-ci shows whether a failure also happens without your change.</p>

- It runs the 22 common jobs on any Gerrit patch set or on master.
- Repeat one job on your change and on its base, and compare the counts.
- Your own runners add the hardware the common jobs lack, and your agents run the same jobs with `gh`.

---
layout: center
---

# Backup slides

<p class="kicker">Reference material, for questions.</p>

---

# Backup: RDMA without RDMA hardware

<p class="kicker"><a href="https://github.com/spdk/spdk/issues/3902">#3902</a> over Soft-RoCE failed in 6 of 77 runs on a local machine with 16 CPUs, and in none on a GitHub-hosted runner.</p>

| Machine | SPDK | Test runs | Failed |
|---|---|---|---|
| Local, 16 CPUs | master | 77 | 6 |
| Local, limited to 4 CPUs | master | 20 | 0 |
| GitHub-hosted runner, 4 CPUs | master, run <a href="https://github.com/tomzawadzki/spdk-ci/actions/runs/45642650473">45642650473</a> | 100 (5 samples × 20) | 0 |
| Local, 16 CPUs | series | 100 | 0 |
| GitHub-hosted runner, 4 CPUs | series, run <a href="https://github.com/tomzawadzki/spdk-ci/actions/runs/45642762466">45642762466</a> | 100 (5 samples × 20) | 0 |

All runs used the spdk-ci VM with 8 vCPUs. The GitHub-hosted runner missed it in 100 test runs on master, and the machine with 16 CPUs found it. The series, <a href="https://review.spdk.io/c/spdk/spdk/+/29805">29805</a> to <a href="https://review.spdk.io/c/spdk/spdk/+/29809">29809</a>, fixes #3902. The job comes from a branch of the fork.

<p class="src">spdk-artifacts <a href="https://tomzawadzki.github.io/spdk_artifacts/gerrit/issue_3902/">gerrit/issue_3902</a>, "Soft-RoCE stalled with 16 host CPUs, not with 4", in the spdk-ci VM with 8 vCPUs; job on the <a href="https://github.com/tomzawadzki/spdk-ci/tree/rxe_job">rxe_job</a> branch.</p>
