/**
 * Q1-Grade Statistical & OS Performance Metrics Module
 * Computes mean, median (p50), p95, p99, Jain's Fairness Index, SLA Miss Rate,
 * Starvation Ratio, Utilization, Throughput, Confidence Intervals, and Cohen's d.
 */

export function round(v, digits = 2) {
  if (!Number.isFinite(v)) return 0;
  const f = 10 ** digits;
  return Math.round(v * f) / f;
}

export function mean(arr) {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

export function stdDev(arr) {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  const variance = arr.reduce((s, x) => s + (x - m) ** 2, 0) / (arr.length - 1);
  return Math.sqrt(variance);
}

export function percentile(arr, p) {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = (p / 100) * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

/**
 * 95% confidence interval half-width (normal approx with t_0.975 correction for small n).
 */
export function ci95(arr) {
  if (arr.length < 2) return 0;
  const n = arr.length;
  const tCrit = n <= 5 ? 2.776 : n <= 10 ? 2.262 : n <= 20 ? 2.093 : n <= 30 ? 2.045 : 1.96;
  return tCrit * (stdDev(arr) / Math.sqrt(n));
}

/**
 * Jain's Fairness Index on waiting or stretch ratios.
 * Range: [1/n, 1.0]. 1.0 indicates perfectly fair allocation.
 */
export function jainsFairness(values) {
  if (!values.length) return 1;
  // Convert waits to bounded positive service efficiency: 1 / (1 + stretch)
  const sum = values.reduce((a, b) => a + b, 0);
  const sumSq = values.reduce((a, b) => a + b * b, 0);
  if (sumSq === 0) return 1;
  return (sum * sum) / (values.length * sumSq);
}

/**
 * Error function approximation (Abramowitz & Stegun 7.1.26) for two-sided p-values.
 */
function erf(x) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return sign * y;
}

/**
 * Paired two-sided t-test p-value (normal approximation valid for n >= 10, conservative small-n scaling).
 */
export function pairedPValue(baselineArr, candidateArr) {
  const n = Math.min(baselineArr.length, candidateArr.length);
  if (n < 3) return 1;
  const diffs = [];
  for (let i = 0; i < n; i++) diffs.push(baselineArr[i] - candidateArr[i]);
  const sd = stdDev(diffs);
  if (sd === 0) return mean(diffs) === 0 ? 1 : 0.0001;
  const tStat = Math.abs(mean(diffs) / (sd / Math.sqrt(n)));
  // Apply mild df adjustment factor for small sample sizes
  const zAdj = tStat * (n < 30 ? Math.sqrt((n - 2) / Math.max(1, n)) : 1);
  const p = 2 * (1 - 0.5 * (1 + erf(zAdj / Math.SQRT2)));
  return Math.max(0.0001, Math.min(1, round(p, 4)));
}

export function sigStars(p) {
  if (p < 0.001) return '***';
  if (p < 0.01) return '**';
  if (p < 0.05) return '*';
  return 'ns';
}

/**
 * Paired Cohen's d effect size (positive means baseline > candidate, i.e., candidate reduces metric).
 */
export function pairedCohensD(baselineArr, candidateArr) {
  const n = Math.min(baselineArr.length, candidateArr.length);
  if (n < 2) return 0;
  const diffs = [];
  for (let i = 0; i < n; i++) diffs.push(baselineArr[i] - candidateArr[i]);
  const sd = stdDev(diffs);
  if (sd === 0) return 0;
  return mean(diffs) / sd;
}

/**
 * Computes full OS scheduling metrics for a completed simulation run.
 */
export function computeRunMetrics(completedJobs, timeline, {
  cores = 1,
  contextSwitches = 0,
  contextSwitchTime = 0,
  stationPowerKw = [2.4, 3.2, 0.6, 0.9],
} = {}) {
  if (!completedJobs.length) {
    return {
      n: 0,
      avgWait: 0,
      medianWait: 0,
      p95Wait: 0,
      p99Wait: 0,
      maxWait: 0,
      avgTurnaround: 0,
      avgResponse: 0,
      jainsIndex: 1,
      slaMissRate: 0,
      starvationCount: 0,
      starvationRatio: 0,
      contextSwitches: 0,
      contextSwitchTime: 0,
      overheadPct: 0,
      makespan: 0,
      utilizationPct: 0,
      throughput: 0,
      vipAvgWait: 0,
      normalAvgWait: 0,
      energyKJ: 0,
      edp: 0,
      thermalReusePct: 0,
    };
  }

  const waits = completedJobs.map((j) => j.wait);
  const tas = completedJobs.map((j) => j.turnaround);
  const responses = completedJobs.map((j) => j.response);
  // Bounded service ratio for Jain's fairness: burst / turnaround in (0, 1]
  const efficiency = completedJobs.map((j) => (j.turnaround > 0 ? j.burst / j.turnaround : 1));
  const vipWaits = completedJobs.filter((j) => j.vip).map((j) => j.wait);
  const normalWaits = completedJobs.filter((j) => !j.vip).map((j) => j.wait);

  const slaMisses = completedJobs.filter((j) => j.completion > j.deadline).length;
  // A job is considered starved if wait > 2.5 * burst AND wait > 45s
  const starvationCount = completedJobs.filter((j) => j.wait > Math.max(45, j.burst * 2.5)).length;

  const makespan = Math.max(...completedJobs.map((j) => j.completion), ...timeline.map((s) => s.end), 1);
  const execSlices = timeline.filter((s) => s.kind === 'exec');
  const totalBusy = execSlices.reduce((acc, s) => acc + (s.end - s.start), 0);
  const totalCapacity = Math.max(1, makespan * cores);
  const utilizationPct = Math.min(100, (totalBusy / totalCapacity) * 100);
  const overheadPct = (contextSwitchTime / totalCapacity) * 100;

  // Cyber-physical Energy & Thermal Locality Model (kJ = kW * s)
  let energyKJ = 0;
  let warmHits = 0;
  let transitions = 0;
  const lastStationByCore = new Map();
  const sortedExec = [...execSlices].sort((a, b) => a.start - b.start);
  for (const s of sortedExec) {
    const dur = s.end - s.start;
    const kw = stationPowerKw[s.station] ?? 1.8;
    const prev = lastStationByCore.get(s.core);
    if (prev !== undefined) {
      transitions++;
      if (prev === s.station) warmHits++;
      else energyKJ += kw * 0.35 * 2; // cold-start reheating surge energy
    }
    energyKJ += kw * dur;
    lastStationByCore.set(s.core, s.station);
  }
  const idleTime = Math.max(0, totalCapacity - totalBusy);
  energyKJ += idleTime * 0.15; // standby keep-warm draw
  const avgWaitVal = mean(waits);
  const thermalReusePct = transitions > 0 ? (warmHits / transitions) * 100 : 100;
  const edp = energyKJ * Math.max(1, avgWaitVal) / 1000; // scaled Energy-Delay Product

  return {
    n: completedJobs.length,
    avgWait: round(avgWaitVal),
    medianWait: round(percentile(waits, 50)),
    p95Wait: round(percentile(waits, 95)),
    p99Wait: round(percentile(waits, 99)),
    maxWait: round(Math.max(...waits)),
    avgTurnaround: round(mean(tas)),
    avgResponse: round(mean(responses)),
    jainsIndex: round(jainsFairness(efficiency), 4),
    slaMissRate: round((slaMisses / completedJobs.length) * 100),
    starvationCount,
    starvationRatio: round((starvationCount / completedJobs.length) * 100),
    contextSwitches,
    contextSwitchTime: round(contextSwitchTime),
    overheadPct: round(overheadPct),
    makespan: round(makespan),
    utilizationPct: round(utilizationPct),
    throughput: round((completedJobs.length / makespan) * 60), // jobs per minute
    vipAvgWait: round(mean(vipWaits)),
    normalAvgWait: round(mean(normalWaits)),
    energyKJ: round(energyKJ),
    edp: round(edp),
    thermalReusePct: round(thermalReusePct),
  };
}
