/**
 * Deterministic Seeded PRNG (Mulberry32) & Reproducible Workload Generators
 * Ensures every Q1 benchmark, ablation study, and figure is 100% reproducible.
 */

import { ALL_ITEMS, STAGE_NAMES } from './constants.js';

export function createPRNG(seed = 42) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickRandom(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

/**
 * Generates a realistic list of job objects for simulation/benchmarking.
 * @param {object} opts
 * @param {string} opts.profile - 'uniform' | 'rush_hour' | 'heavy_tail' | 'adversarial'
 * @param {number} opts.numJobs - total dish jobs to emit
 * @param {number} opts.seed - deterministic PRNG seed
 * @param {number} opts.vipRatio - fraction of VIP jobs (0..1)
 * @param {number} opts.slaMultiplier - multiplier used for relative deadline
 */
export function generateWorkload({
  profile = 'heavy_tail',
  numJobs = 24,
  seed = 101,
  vipRatio = 0.25,
  slaMultiplier = 2.6,
} = {}) {
  const rng = createPRNG(seed);
  const jobs = [];
  let t = 0;

  const longItems = ALL_ITEMS.filter((i) => i.burst >= 40);
  const shortItems = ALL_ITEMS.filter((i) => i.burst <= 25);

  for (let i = 0; i < numJobs; i++) {
    let item;
    let dt;
    let isVip = rng() < vipRatio;

    if (profile === 'uniform') {
      item = pickRandom(ALL_ITEMS, rng);
      dt = i === 0 ? 0 : Math.floor(rng() * 10) + 3;
    } else if (profile === 'rush_hour') {
      item = pickRandom(ALL_ITEMS, rng);
      // Clustered arrivals: 65% chance of tight burst (0..3s), 35% lull (6..14s)
      dt = i === 0 ? 0 : rng() < 0.65 ? Math.floor(rng() * 4) : Math.floor(rng() * 9) + 6;
      if (i % 5 === 0) isVip = true;
    } else if (profile === 'heavy_tail') {
      item = rng() < 0.35 ? pickRandom(longItems, rng) : pickRandom(shortItems, rng);
      dt = i === 0 ? 0 : Math.floor(rng() * 8) + 2;
    } else if (profile === 'adversarial') {
      // Plant heavy long jobs early, then flood with short jobs to expose SRTF starvation
      if (i < 3) {
        item = longItems[i % longItems.length];
        dt = i === 0 ? 0 : 1;
        isVip = i === 1;
      } else {
        item = pickRandom(shortItems, rng);
        dt = Math.floor(rng() * 4) + 2;
        isVip = rng() < 0.15;
      }
    } else {
      item = pickRandom(ALL_ITEMS, rng);
      dt = i === 0 ? 0 : 5;
    }

    t += dt;
    const customerIdx = (i % Math.max(4, Math.ceil(numJobs / 3))) + 1;
    const baseSla = Math.max(item.sla || 40, Math.round(item.burst * slaMultiplier));

    jobs.push({
      jobId: `J${i + 1}`,
      pid: `P${customerIdx}`,
      customerName: `Customer ${customerIdx}`,
      itemName: item.name,
      emoji: item.emoji,
      stageIdx: item.stageIdx,
      stageName: STAGE_NAMES[item.stageIdx],
      station: item.station,
      ingredient: item.ingredient,
      burst: item.burst,
      ioBurst: item.ioBurst,
      arrival: t,
      deadline: t + baseSla,
      slaBudget: baseSla,
      vip: isVip,
      priority: isVip ? 0 : 1,
    });
  }

  return jobs;
}

/**
 * Generates an ingredient page-reference string from a list of jobs.
 */
export function generateReferenceString(jobs, seed = 77) {
  const rng = createPRNG(seed);
  const refs = [];
  const extras = ['GARLIC', 'HERBS', 'OIL', 'SALT', 'CHILI', 'MINT'];
  for (const j of jobs) {
    refs.push(j.ingredient);
    if (rng() < 0.55) refs.push(pickRandom(extras, rng));
  }
  return refs;
}
