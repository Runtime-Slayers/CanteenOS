import assert from 'node:assert/strict';
import test from 'node:test';
import { openAtelierDB } from '../src/core/db.mjs';
import { EU_14_ALLERGENS, auditAllergenSafety, classifyHaccpTemp } from '../src/core/allergenHaccp.js';
import { analyzeFlavorPairing } from '../src/core/flavorGraph.js';
import { computeCoolingTemp, simulateSchedule } from '../src/core/scheduler.js';
import { computeISO15066SSM } from '../src/core/robotics.js';
import { composeAtelierDish } from '../src/core/culinosavourBridge.mjs';
import { buildSonicProfile } from '../src/core/sonicEngine.js';
import { normalizeHospitalityWebhook } from '../src/core/hospitalityAdapters.mjs';
import { generateWorkload } from '../src/core/prng.js';

test('node:sqlite ACID ledger seeds 3 Reserved Chairs, persists orders, and logs HACCP', () => {
  const store = openAtelierDB(':memory:');
  const chairs = store.listChairs();
  assert.equal(chairs.length, 3);
  const c1 = store.getChair('CHAIR-A1');
  assert.equal(c1.reservation_source, 'OPERA');

  const id = store.saveBespokeOrder({
    chairCode: 'CHAIR-A1',
    guestPrompt: { ingredients: ['saffron'] },
    output: { dishTitle: 'Saffron Velouté' },
    executionMode: 'culinosavour-local-fallback',
    flavorScore: 0.65,
    allergenVerified: true,
  });
  const approved = store.approveOrder(id);
  assert.equal(approved.chef_approved, 1);

  store.logHaccp({ dishId: 'D1', stationId: 'SAUCIER', tempC: 38, zoneStatus: 'DANGER_ZONE' });
  const ledger = store.getLedgerSummary();
  assert.equal(ledger.haccp.length, 1);
  store.close();
});

test('EU-14 Ring-0 Bio-Safety blocks anaphylactic allergens and enforces sanitization flushes', () => {
  assert.equal(EU_14_ALLERGENS.length, 14);
  const blocked = auditAllergenSafety(
    ['crustaceans'],
    [{ allergen: 'crustaceans', severity: 'anaphylactic' }],
    [{ resourceId: 'R1-FRYER', taintedBy: ['crustaceans'] }]
  );
  assert.equal(blocked.verifiedSafe, false);
  assert.equal(blocked.ringStatus, 'RING-0 BLOCKED');
  assert.equal(blocked.requiredFlushes.length, 1);

  const sub = auditAllergenSafety(['milk'], [{ allergen: 'milk', severity: 'intolerance' }]);
  assert.equal(sub.verifiedSafe, true);
  assert.ok(sub.substitutions.length >= 1);
});

test('HACCP 5°C–60°C danger-zone classifier flags violations and compliant holds', () => {
  assert.equal(classifyHaccpTemp(4).zoneStatus, 'SAFE_COLD');
  assert.equal(classifyHaccpTemp(35).safe, false);
  assert.equal(classifyHaccpTemp(35).zoneStatus, 'DANGER_ZONE');
  assert.equal(classifyHaccpTemp(64).zoneStatus, 'SAFE_HOT');
  assert.equal(classifyHaccpTemp(78).zoneStatus, 'LETHAL_COOK');
});

test('FlavorDB2 Jaccard pairing returns valid overlap and safe bridge ingredient', () => {
  const res = analyzeFlavorPairing(['saffron', 'truffle'], 0.8, ['crustaceans']);
  assert.ok(res.averageJaccard >= 0 && res.averageJaccard <= 1);
  assert.ok(res.bridge);
  assert.ok(!res.bridge.allergens.includes('crustaceans'));
});

test('ChronoPass v5 completes all jobs and Newton cooling decreases monotonically', () => {
  const t0 = computeCoolingTemp(78, 0);
  const t1 = computeCoolingTemp(78, 60);
  const t2 = computeCoolingTemp(78, 180);
  assert.ok(t0 > t1 && t1 > t2);

  const jobs = generateWorkload({ profile: 'heavy_tail', numJobs: 18, seed: 2026 });
  const sim = simulateSchedule(jobs, 'chronopass', { cores: 2, contextSwitchCost: 2 });
  assert.equal(sim.jobs.length, 18);
  assert.ok(sim.jobs.every((j) => j.state === 'TERMINATED'));
});

test('ISO/TS 15066 SSM computes positive separation S_p and throttles speed under close proximity', () => {
  const ssmSafe = computeISO15066SSM({ measuredDistanceM: 4.0, robotSpeedMps: 0.9 });
  assert.equal(ssmSafe.compliant, true);

  const ssmClose = computeISO15066SSM({ measuredDistanceM: 0.6, robotSpeedMps: 1.0 });
  assert.equal(ssmClose.compliant, false);
  assert.ok(ssmClose.maxSafeVelocityMps < 1.0);

  const ssmStop = computeISO15066SSM({ measuredDistanceM: 4.0, eStop: true });
  assert.equal(ssmStop.maxSafeVelocityMps, 0);
});

test('culinosavourBridge produces complete contract and respects Ring-0 allergen exclusion', async () => {
  const dish = await composeAtelierDish({
    chairCode: 'CHAIR-A1',
    ingredientIds: ['saffron', 'truffle'],
    guestAllergens: [{ allergen: 'crustaceans', severity: 'anaphylactic' }],
    ambientDb: 78,
  });
  assert.equal(dish.executionMode, 'culinosavour-local-fallback');
  assert.equal(dish.skillContractLoaded, true);
  assert.equal(dish.bioSafetyCertificate.verifiedSafe, true);
  assert.ok(dish.macrosPerServing.calories_kcal > 0);
  assert.ok(dish.sonicSeasoningProfile.maskingLossPct > 0);
});

test('Sonic seasoning profile compensates loud ambient rooms and hospitality adapters normalize webhooks', () => {
  const loud = buildSonicProfile({ tasteVector: { sweet: 0.8 }, ambientDb: 86 });
  assert.ok(loud.maskingLossPct > 20);
  assert.equal(normalizeHospitalityWebhook('opera-ohip', {}).provider, 'Oracle OHIP / OPERA Cloud');
  assert.equal(normalizeHospitalityWebhook('simphony', {}).provider, 'Oracle MICROS Simphony POS');
  assert.equal(normalizeHospitalityWebhook('sevenrooms', {}).provider, 'SevenRooms');
});
