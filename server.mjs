/**
 * CanteenOS Zero-Dependency HTTP Server & Live REST API (OpenAPI 3.1)
 * Serves both the interactive web dashboard AND live /api/v1/* endpoints
 * for the Postman collection (api/postman_collection.json).
 *
 * Run: node server.mjs
 */

import http from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { extname, join, dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ALGORITHMS } from './src/core/constants.js';
import { simulateSchedule } from './src/core/scheduler.js';
import { runMonteCarloBenchmark, runSensitivitySweep } from './src/core/benchmarks.js';
import { checkSafety, evaluateResourceRequest } from './src/core/bankers.js';
import { simulatePageReplacement, compareAllPageAlgorithms } from './src/core/memory.js';
import { scanPayloadSecurity } from './src/core/security.js';
import { evaluateHRISafety, KITCHEN_ZONES, planAStarPath, computeISO15066SSM } from './src/core/robotics.js';
import { openAtelierDB } from './src/core/db.mjs';
import { auditAllergenSafety, classifyHaccpTemp } from './src/core/allergenHaccp.js';
import { composeAtelierDish } from './src/core/culinosavourBridge.mjs';
import { normalizeHospitalityWebhook } from './src/core/hospitalityAdapters.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8080);

const atelierDB = openAtelierDB(join(__dirname, 'data', 'canteen_atelier.db'));
const webhookLog = [];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.yaml': 'application/yaml; charset=utf-8',
  '.yml': 'application/yaml; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.jsonl': 'application/x-ndjson; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function sendJSON(res, code, data) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data, null, 2));
}

function readJSONBody(req) {
  return new Promise((resolveBody, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolveBody(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = url.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  // ── Live API v1 Endpoints ──────────────────────────────────────
  if (pathname === '/api/v1/health' && req.method === 'GET') {
    return sendJSON(res, 200, {
      status: 'ok',
      service: 'CanteenOS Atelier Kernel API',
      version: '5.0.0',
      algorithms: ALGORITHMS.map((a) => a.id),
      timestamp: new Date().toISOString(),
    });
  }

  if (pathname === '/api/v1/results' && req.method === 'GET') {
    const file = join(__dirname, 'docs', 'experimental_results.json');
    if (!existsSync(file)) return sendJSON(res, 404, { error: 'Run scripts/run_benchmarks.mjs first' });
    return sendJSON(res, 200, JSON.parse(readFileSync(file, 'utf8')));
  }

  if (pathname === '/api/v1/greenstar/ledger' && req.method === 'GET') {
    return sendJSON(res, 200, {
      ...atelierDB.getLedgerSummary(),
      chairs: atelierDB.listChairs(),
      webhooks: webhookLog.slice(0, 15),
    });
  }

  if (pathname.startsWith('/api/v1/') && req.method === 'POST') {
    try {
      const body = await readJSONBody(req);

      if (pathname === '/api/v1/simulate') {
        const { algorithm = 'ca_asrtf', jobs = [], cores = 2, contextSwitchCost = 2, rrQuantum = 10 } = body;
        if (!Array.isArray(jobs) || !jobs.length) {
          return sendJSON(res, 400, { error: 'jobs must be a non-empty array' });
        }
        const result = simulateSchedule(jobs, algorithm, { cores, contextSwitchCost, rrQuantum });
        return sendJSON(res, 200, result);
      }

      if (pathname === '/api/v1/benchmark') {
        const {
          profile = 'heavy_tail',
          trials = 20,
          numJobs = 26,
          baseSeed = 2026,
          cores = 2,
          contextSwitchCost = 2,
          algorithms = ALGORITHMS.map((a) => a.id),
        } = body;
        const bm = runMonteCarloBenchmark({
          profile,
          trials: Math.min(100, Math.max(1, Number(trials))),
          numJobs: Math.min(100, Math.max(4, Number(numJobs))),
          baseSeed: Number(baseSeed),
          algoIds: algorithms,
          config: { cores: Number(cores), contextSwitchCost: Number(contextSwitchCost) },
        });
        return sendJSON(res, 200, {
          profile: bm.profile,
          trials: bm.trials,
          numJobs: bm.numJobs,
          baseSeed: bm.baseSeed,
          config: bm.config,
          summary: bm.summary,
        });
      }

      if (pathname === '/api/v1/sensitivity') {
        const sweep = runSensitivitySweep(body);
        return sendJSON(res, 200, sweep);
      }

      if (pathname === '/api/v1/bankers/check') {
        const { resources, processes, request } = body;
        if (!Array.isArray(resources) || !Array.isArray(processes)) {
          return sendJSON(res, 400, { error: 'resources and processes arrays are required' });
        }
        if (request && request.pid && Array.isArray(request.vector)) {
          return sendJSON(res, 200, evaluateResourceRequest(resources, processes, request.pid, request.vector));
        }
        return sendJSON(res, 200, checkSafety(resources, processes));
      }

      if (pathname === '/api/v1/memory/replace') {
        const { references = [], frameCount = 4, algorithm = 'lru', compareAll = false } = body;
        if (!Array.isArray(references) || !references.length) {
          return sendJSON(res, 400, { error: 'references must be a non-empty array' });
        }
        if (compareAll) return sendJSON(res, 200, { results: compareAllPageAlgorithms(references, frameCount) });
        return sendJSON(res, 200, simulatePageReplacement(references, frameCount, algorithm));
      }

      if (pathname === '/api/v1/security/scan') {
        const result = await scanPayloadSecurity(body.payload ?? body, { kind: body.kind || 'json' });
        return sendJSON(res, 200, result);
      }

      if (pathname === '/api/v1/robotics/plan') {
        const start = body.start || KITCHEN_ZONES.pass;
        const goal = body.goal || KITCHEN_ZONES.tableA;
        const plan = planAStarPath(start, goal);
        const safety = evaluateHRISafety({
          distanceM: plan.distanceM,
          speedMps: Number(body.speedMps ?? 0.9),
          humansNearby: Number(body.humansNearby ?? 1),
          eStop: Boolean(body.eStop),
          isVip: Boolean(body.isVip),
        });
        return sendJSON(res, 200, { ...plan, hri: safety });
      }

      if (pathname === '/api/v1/robotics/iso15066') {
        return sendJSON(res, 200, computeISO15066SSM(body));
      }

      if (pathname === '/api/v1/atelier/verify-chair') {
        const chair = atelierDB.getChair(String(body.chairCode || '').trim().toUpperCase());
        if (!chair) return sendJSON(res, 404, { verified: false, error: 'Reserved chair token not found.' });
        return sendJSON(res, 200, { verified: true, chair });
      }

      if (pathname === '/api/v1/atelier/culinosavour') {
        const chair = atelierDB.getChair(String(body.chairCode || 'CHAIR-A1').trim().toUpperCase());
        if (!chair) return sendJSON(res, 403, { error: 'Verified Reserved-Chair token required.' });
        const composition = await composeAtelierDish({
          chairCode: chair.chair_code,
          ingredientIds: body.ingredientIds || ['saffron', 'truffle'],
          culinaryStyle: body.culinaryStyle || chair.palateMemory.preferredStyle || 'Heritage Indian Tasting',
          texture: body.texture || 'Velvety & Crisp Contrast',
          polarity: body.polarity ?? 0.78,
          guestAllergens: body.guestAllergens || chair.allergenProfile || [],
          ambientDb: Number(body.ambientDb ?? 48),
        });
        const orderId = atelierDB.saveBespokeOrder({
          chairCode: chair.chair_code,
          guestPrompt: body,
          output: composition,
          executionMode: composition.executionMode,
          flavorScore: composition.molecularPairingReport.averageJaccard,
          allergenVerified: composition.bioSafetyCertificate.verifiedSafe,
        });
        return sendJSON(res, 200, { orderId, ...composition });
      }

      if (pathname === '/api/v1/atelier/approve-fire') {
        const order = atelierDB.approveOrder(Number(body.orderId));
        return sendJSON(res, 200, { ok: Boolean(order), order });
      }

      if (pathname === '/api/v1/safety/allergen-audit') {
        const audit = auditAllergenSafety(body.dishAllergens || [], body.guestProfile || [], body.equipmentState || []);
        const tempCheck = body.tempC !== undefined ? classifyHaccpTemp(body.tempC) : null;
        if (tempCheck) {
          atelierDB.logHaccp({
            dishId: String(body.dishId || 'DISH-CHECK'),
            stationId: String(body.stationId || 'SAUCIER'),
            tempC: Number(body.tempC),
            zoneStatus: tempCheck.zoneStatus,
          });
        }
        return sendJSON(res, 200, { ...audit, haccp: tempCheck });
      }

      if (pathname.startsWith('/api/v1/integrations/webhook/')) {
        const provider = pathname.split('/').pop();
        const event = normalizeHospitalityWebhook(provider, body);
        webhookLog.unshift(event);
        return sendJSON(res, 200, { accepted: true, event });
      }

      return sendJSON(res, 404, { error: `Unknown endpoint ${pathname}` });
    } catch (err) {
      return sendJSON(res, 400, { error: err.message });
    }
  }

  // ── Static Frontend Files ──────────────────────────────────────
  let rel = pathname === '/' ? '/index.html' : pathname;
  const fullPath = resolve(__dirname, '.' + rel);
  if (!fullPath.startsWith(__dirname + sep) && fullPath !== __dirname) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  if (!existsSync(fullPath) || statSync(fullPath).isDirectory()) {
    res.writeHead(404);
    return res.end('Not found');
  }
  const mime = MIME[extname(fullPath)] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': mime });
  res.end(readFileSync(fullPath));
});

server.listen(PORT, () => {
  console.log(`CanteenOS v5.0 (Atelier Edition) running at http://localhost:${PORT}`);
  console.log(`Live OpenAPI endpoints ready at http://localhost:${PORT}/api/v1/health`);
});
