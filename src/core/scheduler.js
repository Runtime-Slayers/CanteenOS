/**
 * CanteenOS Discrete-Event Multi-Core CPU Scheduler Engine
 * Supports 7 algorithms with exact preempted slice logging (true Gantt charts),
 * context-switch overhead, thermal/station affinity, MLFQ feedback queues,
 * EDF real-time deadlines, and the proposed CA-A-SRTF+ algorithm.
 */

import { DEFAULT_CONFIG } from './constants.js';
import { computeRunMetrics, round } from './metrics.js';

/**
 * Newton's Law of Cooling: T(t) = T_env + (T_0 - T_env) * exp(-k * dt)
 * Used by CA-A-SRTF+ ChronoPass to compute thermal-decay urgency at the pass.
 */
export function computeCoolingTemp(t0, dt, { envTemp = 22, k = 0.012 } = {}) {
  return round(envTemp + (t0 - envTemp) * Math.exp(-k * Math.max(0, dt)), 1);
}

/**
 * Computes the proposed CA-A-SRTF+ effective priority score (lower = higher priority).
 */
export function computeCAAScore(job, now, lastStation, cfg) {
  const waited = Math.max(0, now - job.arrival - (job.burst - job.remaining));
  const slaRef = Math.max(10, job.slaBudget || job.burst * cfg.slaMultiplier);
  const agingFactor = Math.pow(1 + cfg.agingLambda * (waited / slaRef), cfg.agingPower);
  const affinityDiscount = lastStation !== null && job.station === lastStation ? 1 - cfg.affinityGamma : 1;
  const stagePenalty = cfg.stageWeight * (job.stageIdx ?? 0);
  const vipOffset = job.vip ? cfg.vipBonus : 0;

  // Aging attenuates both remaining work and stage penalty, guaranteeing bounded starvation
  return (job.remaining * affinityDiscount + stagePenalty) / agingFactor - vipOffset;
}

/**
 * Runs a single discrete-tick (1s granularity) multi-core simulation.
 * @param {Array<object>} inputJobs
 * @param {string} algoId - 'fcfs' | 'sjf' | 'srtf' | 'rr' | 'mlfq' | 'edf' | 'ca_asrtf'
 * @param {object} userCfg - overrides for DEFAULT_CONFIG
 */
export function simulateSchedule(inputJobs, algoId = 'ca_asrtf', userCfg = {}) {
  const cfg = { ...DEFAULT_CONFIG, ...userCfg };
  const coresCount = Math.max(1, Math.min(4, Math.floor(cfg.cores || 1)));
  const csCost = Math.max(0, Math.round(cfg.contextSwitchCost || 0));
  const rrQ = Math.max(1, Math.round(cfg.rrQuantum || 10));
  const mlfqQ = Array.isArray(cfg.mlfqQuanta) && cfg.mlfqQuanta.length === 3 ? cfg.mlfqQuanta : [8, 16, 32];
  const boostInterval = Math.max(15, Math.round(cfg.mlfqBoostInterval || 80));

  if (!inputJobs || !inputJobs.length) {
    return {
      algoId,
      config: cfg,
      jobs: [],
      timeline: [],
      pcbSnapshots: [],
      events: [],
      metrics: computeRunMetrics([], [], { cores: coresCount }),
    };
  }

  // Deep clone jobs into kernel PCB structures
  const jobs = inputJobs.map((j, idx) => ({
    ...j,
    jobId: j.jobId || `J${idx + 1}`,
    remaining: j.burst,
    state: 'NEW',
    startTime: null,
    completion: null,
    queueLevel: 0,
    sliceUsed: 0,
    preemptions: 0,
    lastCore: null,
    wait: 0,
    turnaround: 0,
    response: 0,
    deadline: j.deadline ?? j.arrival + Math.max(j.sla || 40, Math.round(j.burst * cfg.slaMultiplier)),
    slaBudget: j.slaBudget ?? Math.max(j.sla || 40, Math.round(j.burst * cfg.slaMultiplier)),
    vip: Boolean(j.vip || j.type === 'VIP'),
    stageIdx: j.stageIdx ?? j.stagePriority ?? 0,
    station: j.station ?? 0,
  }));

  const readyQueue = [];
  const cores = Array.from({ length: coresCount }, (_, id) => ({
    id,
    job: null,
    csRemaining: 0,       // remaining context-switch penalty ticks
    csFromJobId: null,
    csToJobId: null,
    lastJobId: null,
    lastStation: null,
    activeSlice: null,
  }));

  const timeline = [];
  const events = [];
  let contextSwitches = 0;
  let contextSwitchTime = 0;
  let completedCount = 0;
  let now = 0;
  const totalBurstSum = jobs.reduce((s, j) => s + j.burst, 0);
  const maxArrival = Math.max(...jobs.map((j) => j.arrival));
  const maxTicks = maxArrival + totalBurstSum * (csCost + 2) + 500;

  function logEvent(type, msg, coreId = null, jobId = null) {
    if (events.length < 400) {
      events.push({ time: now, type, coreId, jobId, msg });
    }
  }

  function closeSlice(core) {
    if (core.activeSlice) {
      if (core.activeSlice.end > core.activeSlice.start) {
        timeline.push({ ...core.activeSlice });
      }
      core.activeSlice = null;
    }
  }

  function appendSlice(core, kind, job, duration = 1) {
    const label = kind === 'exec' ? job.jobId : 'CS';
    if (
      core.activeSlice &&
      core.activeSlice.kind === kind &&
      core.activeSlice.jobId === (job ? job.jobId : null) &&
      core.activeSlice.end === now
    ) {
      core.activeSlice.end = now + duration;
    } else {
      closeSlice(core);
      core.activeSlice = {
        core: core.id,
        kind,
        jobId: job ? job.jobId : null,
        pid: job ? job.pid : null,
        itemName: job ? job.itemName : 'Context Switch',
        emoji: job ? job.emoji : '🔄',
        stageIdx: job ? job.stageIdx : -1,
        vip: job ? job.vip : false,
        station: job ? job.station : -1,
        start: now,
        end: now + duration,
        label,
      };
    }
  }

  function sortReadyForCore(core) {
    if (algoId === 'fcfs') {
      readyQueue.sort((a, b) => a.arrival - b.arrival || a.stageIdx - b.stageIdx || a.jobId.localeCompare(b.jobId));
    } else if (algoId === 'sjf' || algoId === 'srtf') {
      readyQueue.sort(
        (a, b) => a.stageIdx - b.stageIdx || a.remaining - b.remaining || a.arrival - b.arrival
      );
    } else if (algoId === 'edf') {
      readyQueue.sort((a, b) => a.deadline - b.deadline || a.remaining - b.remaining || a.arrival - b.arrival);
    } else if (algoId === 'mlfq') {
      readyQueue.sort((a, b) => a.queueLevel - b.queueLevel || a.arrival - b.arrival);
    } else if (algoId === 'ca_asrtf' || algoId === 'ca_asrtf_auto' || algoId === 'chronopass') {
      readyQueue.sort((a, b) => {
        // Inspector-Blind Zero-Variance mode (chronopass) ignores VIP flag for queue-jumping
        const effA = algoId === 'chronopass' ? { ...a, vip: false } : a;
        const effB = algoId === 'chronopass' ? { ...b, vip: false } : b;
        let sa = computeCAAScore(effA, now, core.lastStation, cfg);
        let sb = computeCAAScore(effB, now, core.lastStation, cfg);
        if (algoId === 'chronopass') {
          // Thermal decay urgency: boost jobs sharing a course barrier with an already-completed sibling
          const barrierDoneA = jobs.some((x) => x.pid === a.pid && x.stageIdx === a.stageIdx && x.state === 'TERMINATED');
          const barrierDoneB = jobs.some((x) => x.pid === b.pid && x.stageIdx === b.stageIdx && x.state === 'TERMINATED');
          if (barrierDoneA) sa *= 0.42;
          if (barrierDoneB) sb *= 0.42;
        }
        return sa - sb || a.arrival - b.arrival;
      });
    }
    // RR preserves FIFO queue order
  }

  function shouldPreempt(core, curJob, candidate) {
    if (!curJob || !candidate) return false;
    if (algoId === 'fcfs' || algoId === 'sjf') return false;
    if (algoId === 'rr') {
      return curJob.sliceUsed >= rrQ;
    }
    if (algoId === 'mlfq') {
      const qLim = mlfqQ[Math.min(2, curJob.queueLevel)];
      if (curJob.sliceUsed >= qLim) return true;
      return candidate.queueLevel < curJob.queueLevel;
    }
    if (algoId === 'srtf') {
      if (candidate.stageIdx !== curJob.stageIdx) return candidate.stageIdx < curJob.stageIdx;
      return candidate.remaining < curJob.remaining;
    }
    if (algoId === 'edf') {
      return candidate.deadline < curJob.deadline;
    }
    if (algoId === 'ca_asrtf' || algoId === 'ca_asrtf_auto' || algoId === 'chronopass') {
      const candScore = computeCAAScore(algoId === 'chronopass' ? { ...candidate, vip: false } : candidate, now, core.lastStation, cfg);
      const curScore = computeCAAScore(algoId === 'chronopass' ? { ...curJob, vip: false } : curJob, now, core.lastStation, cfg);
      // Hysteresis guard prevents micro-preemption thrashing
      const threshold = cfg.hysteresisDelta * Math.max(0.5, csCost);
      return candScore < curScore - threshold;
    }
    return false;
  }

  function triggerContextSwitch(core, incomingJob, reason) {
    if (core.lastJobId !== null && core.lastJobId !== incomingJob.jobId && csCost > 0) {
      contextSwitches++;
      core.csRemaining = csCost;
      core.csFromJobId = core.lastJobId;
      core.csToJobId = incomingJob.jobId;
      logEvent('CONTEXT_SWITCH', `Core ${core.id}: CS ${core.lastJobId} → ${incomingJob.jobId} (${csCost}s, ${reason})`, core.id, incomingJob.jobId);
    }
  }

  while (completedCount < jobs.length && now < maxTicks) {
    // 1. Admit newly arrived jobs (NEW -> READY)
    for (const j of jobs) {
      if (j.state === 'NEW' && j.arrival <= now) {
        j.state = 'READY';
        j.queueLevel = 0;
        j.sliceUsed = 0;
        readyQueue.push(j);
        logEvent('ARRIVAL', `${j.jobId} (${j.itemName}${j.vip ? ', VIP' : ''}) arrived → READY`, null, j.jobId);
      }
    }

    // 2. MLFQ anti-starvation priority boost
    if (algoId === 'mlfq' && now > 0 && now % boostInterval === 0) {
      for (const j of readyQueue) j.queueLevel = 0;
      for (const c of cores) if (c.job) c.job.queueLevel = 0;
      logEvent('BOOST', `MLFQ priority boost executed at T=${now}s`);
    }

    // 2b. Closed-loop self-tuning controller for CA-A-SRTF+ Auto
    if (algoId === 'ca_asrtf_auto' && now > 0 && now % 15 === 0) {
      const qLen = readyQueue.length;
      const overdueCount = readyQueue.filter((j) => now - j.arrival > 0.65 * j.slaBudget).length;
      const slaPressure = qLen > 0 ? overdueCount / qLen : 0;
      const csRatio = contextSwitchTime / Math.max(1, now * coresCount);
      // Increase aging λ under high SLA pressure; decay gently otherwise
      cfg.agingLambda = Math.max(1.2, Math.min(5.0, 2.0 + slaPressure * 3.0));
      // Increase hysteresis δ_hyst when context-switch overhead grows excessive
      cfg.hysteresisDelta = Math.max(0.8, Math.min(2.8, 1.15 + csRatio * 10.0));
      // Boost thermal affinity slightly during congested bursts
      cfg.affinityGamma = qLen >= 4 ? 0.28 : 0.18;
      logEvent(
        'AUTO_TUNE',
        `Closed-loop tuned: λ=${cfg.agingLambda.toFixed(2)}, δ=${cfg.hysteresisDelta.toFixed(2)}, γ=${cfg.affinityGamma.toFixed(2)} (SLA_p=${(slaPressure * 100).toFixed(0)}%)`
      );
    }

    // 3. Check preemptions on busy cores (not currently in CS)
    for (const core of cores) {
      if (!core.job || core.csRemaining > 0) continue;
      if (algoId === 'rr' && core.job.sliceUsed >= rrQ) {
        const preempted = core.job;
        preempted.state = 'READY';
        preempted.sliceUsed = 0;
        preempted.preemptions++;
        readyQueue.push(preempted);
        closeSlice(core);
        core.lastJobId = preempted.jobId;
        core.lastStation = preempted.station;
        core.job = null;
        logEvent('QUANTUM', `Core ${core.id}: ${preempted.jobId} quantum expired → READY`, core.id, preempted.jobId);
        continue;
      }
      if (algoId === 'mlfq') {
        const qLim = mlfqQ[Math.min(2, core.job.queueLevel)];
        if (core.job.sliceUsed >= qLim) {
          const preempted = core.job;
          preempted.state = 'READY';
          preempted.sliceUsed = 0;
          preempted.queueLevel = Math.min(2, preempted.queueLevel + 1);
          preempted.preemptions++;
          readyQueue.push(preempted);
          closeSlice(core);
          core.lastJobId = preempted.jobId;
          core.lastStation = preempted.station;
          core.job = null;
          logEvent('DEMOTE', `Core ${core.id}: ${preempted.jobId} demoted to Q${preempted.queueLevel}`, core.id, preempted.jobId);
          continue;
        }
      }
      if (readyQueue.length > 0) {
        sortReadyForCore(core);
        const best = readyQueue[0];
        if (shouldPreempt(core, core.job, best)) {
          const preempted = core.job;
          preempted.state = 'READY';
          preempted.sliceUsed = 0;
          preempted.preemptions++;
          readyQueue.push(preempted);
          readyQueue.shift();
          closeSlice(core);
          core.lastJobId = preempted.jobId;
          core.lastStation = preempted.station;
          core.job = best;
          best.state = 'RUNNING';
          best.lastCore = core.id;
          best.sliceUsed = 0;
          if (best.startTime === null) best.startTime = now;
          triggerContextSwitch(core, best, `preempted ${preempted.jobId}`);
          logEvent('PREEMPT', `Core ${core.id}: ${best.jobId} preempted ${preempted.jobId}`, core.id, best.jobId);
        }
      }
    }

    // 4. Dispatch idle cores (with work stealing across stations)
    for (const core of cores) {
      if (core.job || core.csRemaining > 0) continue;
      if (readyQueue.length === 0) continue;
      sortReadyForCore(core);
      const nextJob = readyQueue.shift();
      core.job = nextJob;
      nextJob.state = 'RUNNING';
      nextJob.lastCore = core.id;
      nextJob.sliceUsed = 0;
      if (nextJob.startTime === null) nextJob.startTime = now;
      triggerContextSwitch(core, nextJob, 'dispatch');
      logEvent('DISPATCH', `Core ${core.id}: dispatched ${nextJob.jobId} (${nextJob.itemName})`, core.id, nextJob.jobId);
    }

    // 5. Advance each core by 1 tick
    for (const core of cores) {
      if (core.csRemaining > 0) {
        appendSlice(core, 'cs', null, 1);
        core.csRemaining--;
        contextSwitchTime++;
        continue;
      }
      if (!core.job) {
        closeSlice(core);
        continue;
      }
      const j = core.job;
      if (j.startTime === null) j.startTime = now;
      appendSlice(core, 'exec', j, 1);
      j.remaining--;
      j.sliceUsed++;

      if (j.remaining <= 0) {
        j.state = 'TERMINATED';
        j.completion = now + 1;
        j.turnaround = j.completion - j.arrival;
        j.wait = Math.max(0, j.turnaround - j.burst);
        j.response = Math.max(0, j.startTime - j.arrival);
        completedCount++;
        core.lastJobId = j.jobId;
        core.lastStation = j.station;
        core.job = null;
        logEvent('COMPLETE', `Core ${core.id}: ${j.jobId} completed (CT=${j.completion}s, W=${j.wait}s)`, core.id, j.jobId);
      }
    }

    now++;
  }

  for (const core of cores) closeSlice(core);

  // Build PCB snapshots for OS inspection table
  const pcbSnapshots = jobs.map((j) => ({
    jobId: j.jobId,
    pid: j.pid,
    itemName: j.itemName,
    emoji: j.emoji,
    vip: j.vip,
    stageName: j.stageName,
    station: j.station,
    state: j.state,
    arrival: j.arrival,
    burst: j.burst,
    deadline: j.deadline,
    startTime: j.startTime ?? 0,
    completion: j.completion ?? now,
    turnaround: round(j.turnaround),
    wait: round(j.wait),
    response: round(j.response),
    preemptions: j.preemptions,
    lastCore: j.lastCore ?? 0,
    slaMet: (j.completion ?? now) <= j.deadline,
  }));

  const metrics = computeRunMetrics(pcbSnapshots, timeline, {
    cores: coresCount,
    contextSwitches,
    contextSwitchTime,
  });

  return {
    algoId,
    config: cfg,
    jobs: pcbSnapshots,
    timeline,
    events,
    metrics,
  };
}

/**
 * Convenience helper to run all 7 algorithms on the exact same workload.
 */
export function runAllAlgorithms(inputJobs, algoIds, cfg = {}) {
  const results = {};
  for (const id of algoIds) {
    results[id] = simulateSchedule(inputJobs, id, cfg);
  }
  return results;
}
