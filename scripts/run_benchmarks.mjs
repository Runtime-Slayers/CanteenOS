import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORKLOAD_PROFILES, ALGORITHMS, DEFAULT_CONFIG } from '../src/core/constants.js';
import { runMonteCarloBenchmark, exportSummaryToCSV } from '../src/core/benchmarks.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

mkdirSync(join(root, 'docs'), { recursive: true });
mkdirSync(join(root, 'dataset'), { recursive: true });

const trials = 30;
const numJobs = 26;
const baseSeed = 2026;
const cfg = { ...DEFAULT_CONFIG, cores: 2, contextSwitchCost: 2 };

const allProfiles = {};
const csvLines = [];
const jsonlLines = [];

console.log(`Running CanteenOS Q1 benchmark suite (${trials} trials x ${numJobs} jobs x ${WORKLOAD_PROFILES.length} profiles)...`);

for (const profile of WORKLOAD_PROFILES) {
  const bm = runMonteCarloBenchmark({
    profile: profile.id,
    trials,
    numJobs,
    baseSeed,
    algoIds: ALGORITHMS.map((a) => a.id),
    config: cfg,
  });
  allProfiles[profile.id] = bm.summary;

  const csv = exportSummaryToCSV(bm).split('\n');
  if (csvLines.length === 0) csvLines.push(csv[0]);
  csvLines.push(...csv.slice(1));

  for (const [algoId, rows] of Object.entries(bm.rawByAlgo)) {
    for (const r of rows) {
      jsonlLines.push(JSON.stringify({ profile: profile.id, algorithm: algoId, cores: cfg.cores, cs_cost: cfg.contextSwitchCost, num_jobs: numJobs, ...r }));
    }
  }

  console.log(`\n=== Profile: ${profile.name} (${profile.id}) ===`);
  for (const s of bm.summary) {
    console.log(
      `  ${s.name.padEnd(11)} | Wait=${String(s.avgWait).padStart(5)}±${String(s.avgWaitCI).padEnd(4)}s | p95=${String(s.p95Wait).padStart(5)}s | Jain=${s.jainsIndex.toFixed(4)} | SLA=${String(s.slaMissRate).padStart(5)}% | Starv=${String(s.starvationRatio).padStart(5)}% | CS=${String(s.contextSwitches).padStart(4)} | VIP=${String(s.vipAvgWait).padStart(5)}s`
    );
  }
}

// Ablation study on adversarial profile (single core to highlight preemption/aging tradeoffs)
const ablationConfigs = [
  { name: 'SRTF Baseline', algo: 'srtf', cfg: { cores: 1, contextSwitchCost: 2 } },
  { name: 'CA-A-SRTF+ (no aging)', algo: 'ca_asrtf', cfg: { cores: 1, contextSwitchCost: 2, agingLambda: 0 } },
  { name: 'CA-A-SRTF+ (no hysteresis)', algo: 'ca_asrtf', cfg: { cores: 1, contextSwitchCost: 2, hysteresisDelta: 0 } },
  { name: 'CA-A-SRTF+ (no affinity)', algo: 'ca_asrtf', cfg: { cores: 1, contextSwitchCost: 2, affinityGamma: 0 } },
  { name: 'CA-A-SRTF+ (Full Proposed)', algo: 'ca_asrtf', cfg: { cores: 1, contextSwitchCost: 2 } },
];

const ablationResults = ablationConfigs.map((item) => {
  const bm = runMonteCarloBenchmark({
    profile: 'adversarial',
    trials: 30,
    numJobs: 26,
    baseSeed: 2026,
    algoIds: [item.algo],
    config: { ...DEFAULT_CONFIG, ...item.cfg },
  });
  return { variant: item.name, ...bm.summary[0] };
});

console.log('\n=== Ablation Study (Adversarial, 1 Core, c_s=2s) ===');
for (const a of ablationResults) {
  console.log(
    `  ${a.variant.padEnd(28)} | Wait=${String(a.avgWait).padStart(5)}s | p95=${String(a.p95Wait).padStart(5)}s | Starv=${String(a.starvationRatio).padStart(5)}% | CS=${String(a.contextSwitches).padStart(4)} | Jain=${a.jainsIndex.toFixed(4)}`
  );
}

const output = {
  generatedAt: new Date().toISOString(),
  experiment: { trials, numJobs, baseSeed, cores: cfg.cores, contextSwitchCost: cfg.contextSwitchCost },
  profiles: allProfiles,
  ablation: ablationResults,
};

writeFileSync(join(root, 'docs', 'experimental_results.json'), JSON.stringify(output, null, 2));
writeFileSync(join(root, 'dataset', 'canteen_os_benchmarks.csv'), csvLines.join('\n') + '\n');
writeFileSync(join(root, 'dataset', 'canteen_os_benchmarks.jsonl'), jsonlLines.join('\n') + '\n');
console.log('\nSaved docs/experimental_results.json, dataset/canteen_os_benchmarks.csv, dataset/canteen_os_benchmarks.jsonl');
