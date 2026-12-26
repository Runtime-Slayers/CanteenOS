/**
 * Reproducible Multi-Trial Monte Carlo Benchmark Suite & Exporters (CSV / JSON / LaTeX)
 */

import { ALGORITHMS, DEFAULT_CONFIG } from './constants.js';
import { generateWorkload } from './prng.js';
import { simulateSchedule } from './scheduler.js';
import { ci95, mean, pairedCohensD, pairedPValue, round, sigStars } from './metrics.js';

/**
 * Runs a multi-trial benchmark across selected algorithms for a workload profile.
 */
export function runMonteCarloBenchmark({
  profile = 'heavy_tail',
  trials = 25,
  numJobs = 24,
  baseSeed = 2026,
  algoIds = ALGORITHMS.map((a) => a.id),
  config = {},
} = {}) {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const rawByAlgo = {};
  for (const id of algoIds) rawByAlgo[id] = [];

  for (let t = 0; t < trials; t++) {
    const seed = baseSeed + t * 37;
    const workload = generateWorkload({
      profile,
      numJobs,
      seed,
      slaMultiplier: cfg.slaMultiplier,
    });
    for (const id of algoIds) {
      const sim = simulateSchedule(workload, id, cfg);
      rawByAlgo[id].push({ trial: t + 1, seed, ...sim.metrics });
    }
  }

  const srtfP95 = (rawByAlgo.srtf || []).map((r) => r.p95Wait);
  const srtfWait = (rawByAlgo.srtf || []).map((r) => r.avgWait);
  const fcfsWait = (rawByAlgo.fcfs || []).map((r) => r.avgWait);

  const summary = algoIds.map((id) => {
    const rows = rawByAlgo[id];
    const meta = ALGORITHMS.find((a) => a.id === id) || { id, name: id, color: '#94a3b8' };
    const waits = rows.map((r) => r.avgWait);
    const p95s = rows.map((r) => r.p95Wait);
    const jains = rows.map((r) => r.jainsIndex);
    const slas = rows.map((r) => r.slaMissRate);
    const starv = rows.map((r) => r.starvationRatio);
    const css = rows.map((r) => r.contextSwitches);
    const utils = rows.map((r) => r.utilizationPct);
    const thrus = rows.map((r) => r.throughput);
    const vips = rows.map((r) => r.vipAvgWait);
    const energies = rows.map((r) => r.energyKJ || 0);
    const edps = rows.map((r) => r.edp || 0);
    const thermals = rows.map((r) => r.thermalReusePct || 0);
    const pValWait = srtfWait.length && id !== 'srtf' ? pairedPValue(srtfWait, waits) : 1;

    return {
      algoId: id,
      name: meta.name,
      color: meta.color,
      novel: Boolean(meta.novel),
      avgWait: round(mean(waits)),
      avgWaitCI: round(ci95(waits)),
      p95Wait: round(mean(p95s)),
      p95WaitCI: round(ci95(p95s)),
      jainsIndex: round(mean(jains), 4),
      slaMissRate: round(mean(slas)),
      starvationRatio: round(mean(starv)),
      contextSwitches: round(mean(css), 1),
      utilizationPct: round(mean(utils)),
      throughput: round(mean(thrus)),
      vipAvgWait: round(mean(vips)),
      energyKJ: round(mean(energies), 1),
      edp: round(mean(edps), 1),
      thermalReusePct: round(mean(thermals), 1),
      pValVsSRTF_Wait: pValWait,
      sigVsSRTF: id === 'srtf' ? '—' : sigStars(pValWait),
      cohensDvsSRTF_P95: srtfP95.length && id !== 'srtf' ? round(pairedCohensD(srtfP95, p95s), 3) : 0,
      cohensDvsFCFS_Wait: fcfsWait.length && id !== 'fcfs' ? round(pairedCohensD(fcfsWait, waits), 3) : 0,
    };
  });

  return {
    profile,
    trials,
    numJobs,
    baseSeed,
    config: cfg,
    summary,
    rawByAlgo,
  };
}

/**
 * Runs a 2D hyperparameter sensitivity sweep (aging λ vs hysteresis δ_hyst) for CA-A-SRTF+.
 */
export function runSensitivitySweep({
  profile = 'heavy_tail',
  lambdas = [0.5, 1.5, 2.4, 3.5, 5.0],
  deltas = [0.0, 0.75, 1.25, 2.0, 3.0],
  trials = 8,
  numJobs = 22,
  baseSeed = 2026,
  cores = 2,
  contextSwitchCost = 2,
} = {}) {
  const grid = [];
  for (const lam of lambdas) {
    const row = [];
    for (const del of deltas) {
      const bm = runMonteCarloBenchmark({
        profile,
        trials,
        numJobs,
        baseSeed,
        algoIds: ['ca_asrtf'],
        config: { cores, contextSwitchCost, agingLambda: lam, hysteresisDelta: del },
      });
      row.push({
        lambda: lam,
        delta: del,
        avgWait: bm.summary[0].avgWait,
        jainsIndex: bm.summary[0].jainsIndex,
        contextSwitches: bm.summary[0].contextSwitches,
      });
    }
    grid.push(row);
  }
  return { profile, lambdas, deltas, grid };
}

/**
 * Exports benchmark summary rows to CSV string.
 */
export function exportSummaryToCSV(benchmark) {
  const headers = [
    'algorithm',
    'profile',
    'trials',
    'num_jobs',
    'cores',
    'context_switch_cost',
    'avg_wait_s',
    'avg_wait_ci95',
    'p95_wait_s',
    'p95_wait_ci95',
    'jains_fairness',
    'sla_miss_pct',
    'starvation_pct',
    'context_switches',
    'utilization_pct',
    'throughput_jpm',
    'vip_avg_wait_s',
    'cohens_d_vs_srtf_p95',
  ];
  const lines = [headers.join(',')];
  for (const r of benchmark.summary) {
    lines.push([
      r.name,
      benchmark.profile,
      benchmark.trials,
      benchmark.numJobs,
      benchmark.config.cores,
      benchmark.config.contextSwitchCost,
      r.avgWait,
      r.avgWaitCI,
      r.p95Wait,
      r.p95WaitCI,
      r.jainsIndex,
      r.slaMissRate,
      r.starvationRatio,
      r.contextSwitches,
      r.utilizationPct,
      r.throughput,
      r.vipAvgWait,
      r.cohensDvsSRTF_P95,
    ].join(','));
  }
  return lines.join('\n');
}

/**
 * Exports benchmark summary rows as a publication-ready LaTeX booktabs table.
 */
export function exportSummaryToLaTeX(benchmark) {
  const rows = benchmark.summary
    .map((r) => {
      const name = r.novel ? `\\textbf{${r.name}}` : r.name;
      return `${name} & $${r.avgWait} \\pm ${r.avgWaitCI}$ & $${r.p95Wait} \\pm ${r.p95WaitCI}$ & ${r.jainsIndex.toFixed(4)} & ${r.slaMissRate}\\% & ${r.starvationRatio}\\% & ${r.contextSwitches} & ${r.throughput} \\\\`;
    })
    .join('\n');

  return `\\begin{table}[htbp]
\\centering
\\caption{Scheduling Benchmark — Profile: \\texttt{${benchmark.profile}} ($n=${benchmark.trials}$ trials, ${benchmark.numJobs} jobs, ${benchmark.config.cores} cores, $c_s=${benchmark.config.contextSwitchCost}$s)}
\\label{tab:canteen_${benchmark.profile}}
\\begin{tabular}{lccccccc}
\\toprule
\\textbf{Algorithm} & \\textbf{Mean Wait (s)} & \\textbf{p95 Wait (s)} & \\textbf{Jain's $J$} & \\textbf{SLA Miss} & \\textbf{Starv.} & \\textbf{Ctx Sw.} & \\textbf{Thru. (j/m)} \\\\
\\midrule
${rows}
\\bottomrule
\\end{tabular}
\\end{table}`;
}
