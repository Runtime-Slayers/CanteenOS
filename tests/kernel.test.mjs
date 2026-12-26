import assert from 'node:assert/strict';
import test from 'node:test';
import { ALGORITHMS, DEFAULT_BANKERS_SCENARIO } from '../src/core/constants.js';
import { generateWorkload, generateReferenceString } from '../src/core/prng.js';
import { simulateSchedule } from '../src/core/scheduler.js';
import { checkSafety, evaluateResourceRequest, detectDeadlockCycle } from '../src/core/bankers.js';
import { compareAllPageAlgorithms, simulatePageReplacement } from '../src/core/memory.js';
import { jainsFairness, pairedCohensD, ci95 } from '../src/core/metrics.js';
import { runMonteCarloBenchmark, exportSummaryToCSV, exportSummaryToLaTeX } from '../src/core/benchmarks.js';
import { scanPayloadSecurity } from '../src/core/security.js';
import { evaluateHRISafety, KITCHEN_ZONES, planAStarPath } from '../src/core/robotics.js';

test('All 7 schedulers complete every job with valid conservation of burst time & non-overlapping core slices', () => {
  const jobs = generateWorkload({ profile: 'heavy_tail', numJobs: 18, seed: 42 });
  const expectedBurst = jobs.reduce((s, j) => s + j.burst, 0);

  for (const algo of ALGORITHMS) {
    const res = simulateSchedule(jobs, algo.id, { cores: 2, contextSwitchCost: 2 });
    assert.equal(res.jobs.length, jobs.length, `${algo.id}: job count mismatch`);
    assert.ok(res.jobs.every((j) => j.state === 'TERMINATED'), `${algo.id}: unterminated job`);
    assert.ok(res.jobs.every((j) => j.wait >= 0 && j.turnaround >= j.burst), `${algo.id}: invalid wait/TA`);

    const execBurst = res.timeline.filter((s) => s.kind === 'exec').reduce((s, sl) => s + (sl.end - sl.start), 0);
    assert.equal(execBurst, expectedBurst, `${algo.id}: total executed burst mismatch`);

    // Check per-core timeline has no overlapping slices
    for (let core = 0; core < 2; core++) {
      const slices = res.timeline.filter((s) => s.core === core).sort((a, b) => a.start - b.start);
      for (let i = 1; i < slices.length; i++) {
        assert.ok(slices[i].start >= slices[i - 1].end, `${algo.id}: overlapping slice on core ${core}`);
      }
    }
  }
});

test('Scheduler engine is 100% deterministic for identical seed and config', () => {
  const jobs = generateWorkload({ profile: 'rush_hour', numJobs: 16, seed: 999 });
  const a = simulateSchedule(jobs, 'ca_asrtf', { cores: 2, contextSwitchCost: 2 });
  const b = simulateSchedule(jobs, 'ca_asrtf', { cores: 2, contextSwitchCost: 2 });
  assert.deepEqual(a.metrics, b.metrics);
  assert.deepEqual(a.timeline, b.timeline);
});

test('CA-A-SRTF+ reduces mean wait, p95 tail latency, and starvation across adversarial trials vs raw SRTF', () => {
  const bm = runMonteCarloBenchmark({
    profile: 'adversarial',
    trials: 10,
    numJobs: 26,
    baseSeed: 2026,
    algoIds: ['srtf', 'ca_asrtf'],
    config: { cores: 1, contextSwitchCost: 2 },
  });
  const srtf = bm.summary.find((s) => s.algoId === 'srtf');
  const ours = bm.summary.find((s) => s.algoId === 'ca_asrtf');
  assert.ok(
    ours.avgWait < srtf.avgWait,
    `Expected CA-A-SRTF+ avgWait (${ours.avgWait}) < SRTF (${srtf.avgWait})`
  );
  assert.ok(
    ours.p95Wait < srtf.p95Wait,
    `Expected CA-A-SRTF+ p95Wait (${ours.p95Wait}) < SRTF (${srtf.p95Wait})`
  );
  assert.ok(
    ours.jainsIndex > srtf.jainsIndex,
    `Expected CA-A-SRTF+ jainsIndex (${ours.jainsIndex}) > SRTF (${srtf.jainsIndex})`
  );
});

test('Banker algorithm detects safe state, grants safe request, and rejects unsafe request', () => {
  const { resources, processes } = DEFAULT_BANKERS_SCENARIO;
  const safety = checkSafety(resources, processes);
  assert.equal(safety.safe, true);
  assert.equal(safety.sequence.length, processes.length);

  // Small safe request
  const grant = evaluateResourceRequest(resources, processes, 'P3', [0, 1, 0, 0]);
  assert.equal(grant.granted, true);

  // Excessive request exceeding Need
  const over = evaluateResourceRequest(resources, processes, 'P1', [5, 0, 0, 0]);
  assert.equal(over.granted, false);
});

test('Wait-For Graph DFS detects deadlock cycle and reports clean DAG', () => {
  const cyclic = { P1: ['P2'], P2: ['P3'], P3: ['P1'] };
  const res1 = detectDeadlockCycle(cyclic);
  assert.equal(res1.deadlock, true);
  assert.ok(res1.cycle.length >= 3);

  const acyclic = { P1: ['P2'], P2: ['P3'], P3: [] };
  const res2 = detectDeadlockCycle(acyclic);
  assert.equal(res2.deadlock, false);
});

test('Page replacement algorithms satisfy Optimal lower-bound and hit+fault conservation', () => {
  const jobs = generateWorkload({ profile: 'uniform', numJobs: 20, seed: 55 });
  const refs = generateReferenceString(jobs, 77);
  const all = compareAllPageAlgorithms(refs, 4);
  const opt = all.find((x) => x.algoId === 'optimal');

  for (const r of all) {
    assert.equal(r.hits + r.faults, refs.length);
    assert.ok(opt.faults <= r.faults, `Optimal (${opt.faults}) should be <= ${r.algoId} (${r.faults})`);
  }

  const single = simulatePageReplacement(['A', 'B', 'A', 'C', 'A'], 2, 'lru');
  assert.equal(single.hits, 2);
  assert.equal(single.faults, 3);
});

test('Statistical helpers compute valid bounds and exporters return structured outputs', () => {
  assert.equal(jainsFairness([1, 1, 1, 1]), 1);
  assert.ok(jainsFairness([1, 0, 0, 0]) <= 0.3);
  assert.ok(ci95([10, 12, 11, 13, 14]) > 0);
  assert.ok(pairedCohensD([20, 22, 24, 26], [10, 12, 13, 15]) > 0);

  const bm = runMonteCarloBenchmark({ profile: 'uniform', trials: 3, numJobs: 10, baseSeed: 12 });
  const csv = exportSummaryToCSV(bm);
  const tex = exportSummaryToLaTeX(bm);
  assert.ok(csv.includes('CA-A-SRTF+'));
  assert.ok(tex.includes('\\begin{table}'));
});

test('Security scanner flags XSS/prototype-pollution and passes clean JSON payloads', async () => {
  const clean = await scanPayloadSecurity('{"algorithm":"ca_asrtf_auto","jobs":[{"id":"J1"}]}');
  assert.equal(clean.verdict, 'CLEAN');
  assert.equal(clean.sha256.length, 64);

  const dirty = await scanPayloadSecurity('{"__proto__":{"pwn":true},"x":"<script>alert(1)</script>"}');
  assert.equal(dirty.verdict, 'BLOCKED');
  assert.ok(dirty.findings.length >= 2);
});

test('Robotics A* planner finds collision-free path and HRI safety enforces slowdown and E-STOP', () => {
  const plan = planAStarPath(KITCHEN_ZONES.pass, KITCHEN_ZONES.tableA);
  assert.equal(plan.found, true);
  assert.ok(plan.distanceM > 0);

  const slow = evaluateHRISafety({ distanceM: plan.distanceM, speedMps: 1.2, humansNearby: 2, eStop: false });
  assert.ok(slow.effectiveSpeed <= 0.65);

  const halted = evaluateHRISafety({ distanceM: plan.distanceM, speedMps: 1.2, humansNearby: 0, eStop: true });
  assert.equal(halted.effectiveSpeed, 0);
  assert.equal(halted.status, 'E-STOP ACTIVE');
});
