/**
 * CanteenOS Robotics Planning, Multi-Agent A* Pathfinding & HRI Safety Layer
 * Bridges OS CPU scheduling (CA-A-SRTF+) to physical autonomous canteen delivery rovers
 * with joint/speed safety caps, obstacle avoidance, and human-robot handover telemetry.
 */

export const GRID_COLS = 10;
export const GRID_ROWS = 6;

// Kitchen floor obstacles (counters, pillars)
export const KITCHEN_OBSTACLES = [
  { x: 3, y: 1 }, { x: 3, y: 2 },
  { x: 6, y: 3 }, { x: 6, y: 4 },
  { x: 4, y: 4 },
];

export const KITCHEN_ZONES = {
  pass: { x: 0, y: 2, label: 'Expedite Pass' },
  stove: { x: 0, y: 0, label: 'Hot Stove' },
  tableA: { x: 8, y: 1, label: 'Table A (VIP)' },
  tableB: { x: 9, y: 4, label: 'Table B' },
  tableC: { x: 5, y: 0, label: 'Table C' },
  charge: { x: 1, y: 5, label: 'Dock' },
};

export const SAFETY_LIMITS = {
  maxSpeedMps: 1.2,      // Mandatory human-vicinity speed limit (m/s)
  humanProximityM: 1.5,  // Slowdown bubble radius (m)
  heartbeatMs: 500,      // Watchdog heartbeat timeout (ms)
};

function isBlocked(x, y, obsSet) {
  return x < 0 || y < 0 || x >= GRID_COLS || y >= GRID_ROWS || obsSet.has(`${x},${y}`);
}

/**
 * Deterministic 4-connected A* shortest path planner on the canteen floor grid.
 */
export function planAStarPath(start, goal, obstacles = KITCHEN_OBSTACLES) {
  const obsSet = new Set(obstacles.map((o) => `${o.x},${o.y}`));
  const key = (p) => `${p.x},${p.y}`;
  const h = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

  const open = [{ ...start, g: 0, f: h(start, goal) }];
  const cameFrom = new Map();
  const gScore = new Map([[key(start), 0]]);
  const closed = new Set();

  const dirs = [
    { x: 1, y: 0 }, { x: -1, y: 0 },
    { x: 0, y: 1 }, { x: 0, y: -1 },
  ];

  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f);
    const cur = open.shift();
    const ck = key(cur);
    if (cur.x === goal.x && cur.y === goal.y) {
      const path = [{ x: cur.x, y: cur.y }];
      let k = ck;
      while (cameFrom.has(k)) {
        const prev = cameFrom.get(k);
        path.unshift(prev);
        k = key(prev);
      }
      return { found: true, path, distanceM: path.length - 1 };
    }
    closed.add(ck);

    for (const d of dirs) {
      const nx = cur.x + d.x;
      const ny = cur.y + d.y;
      const nk = `${nx},${ny}`;
      if (isBlocked(nx, ny, obsSet) || closed.has(nk)) continue;
      const tentG = (gScore.get(ck) ?? Infinity) + 1;
      if (tentG < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, { x: cur.x, y: cur.y });
        gScore.set(nk, tentG);
        if (!open.some((n) => n.x === nx && n.y === ny)) {
          open.push({ x: nx, y: ny, g: tentG, f: tentG + h({ x: nx, y: ny }, goal) });
        }
      }
    }
  }
  return { found: false, path: [], distanceM: Infinity };
}

/**
 * ISO/TS 15066 Speed and Separation Monitoring (SSM) Dynamic Separation Envelope:
 *   S_p(t0) = S_h + S_r + S_s + C + Z_d + Z_r
 * Note: ISO/TS 15066 provides collaborative-application safety guidance and biomechanical limits,
 * not certification for a specific physical cobot model.
 */
export function computeISO15066SSM({
  humanSpeedMps = 1.6,
  robotSpeedMps = 0.9,
  measuredDistanceM = 2.0,
  reactionTimeS = 0.18,
  decelerationMps2 = 2.5,
  intrusionC = 0.12,
  sensorUncertZd = 0.08,
  robotUncertZr = 0.05,
  eStop = false,
} = {}) {
  const tr = Math.max(0.05, Number(reactionTimeS));
  const a = Math.max(0.5, Number(decelerationMps2));
  const vh = Math.max(0, Number(humanSpeedMps));
  const vrReq = Math.max(0, Number(robotSpeedMps));

  const Sh = vh * (tr + vrReq / a);
  const Sr = vrReq * tr;
  const Ss = (vrReq * vrReq) / (2 * a);
  const Sp = Sh + Sr + Ss + intrusionC + sensorUncertZd + robotUncertZr;

  // Solve inversely for maximum safe velocity given measured separation
  const margin = measuredDistanceM - (intrusionC + sensorUncertZd + robotUncertZr);
  let maxSafeVr = 0;
  if (!eStop && margin > 0) {
    // Quadratic: (1/(2a)) v^2 + (tr + vh/a) v + (vh*tr - margin) <= 0
    const qa = 1 / (2 * a);
    const qb = tr + vh / a;
    const qc = vh * tr - margin;
    const disc = qb * qb - 4 * qa * qc;
    if (disc > 0) {
      maxSafeVr = Math.max(0, Math.min(SAFETY_LIMITS.maxSpeedMps, (-qb + Math.sqrt(disc)) / (2 * qa)));
    }
  }

  return {
    standard: 'ISO/TS 15066 SSM (Application Guidance Only — Not Hardware Certification)',
    Sp: Math.round(Sp * 100) / 100,
    components: {
      Sh: Math.round(Sh * 100) / 100,
      Sr: Math.round(Sr * 100) / 100,
      Ss: Math.round(Ss * 100) / 100,
      C: intrusionC,
      Zd: sensorUncertZd,
      Zr: robotUncertZr,
    },
    measuredDistanceM,
    compliant: !eStop && measuredDistanceM >= Sp,
    maxSafeVelocityMps: eStop ? 0 : Math.round(maxSafeVr * 100) / 100,
    status: eStop ? 'E-STOP ACTIVE' : measuredDistanceM >= Sp ? 'SSM COMPLIANT' : 'THROTTLED (SSM)',
  };
}

/**
 * Evaluates HRI comfort & safety metrics for a planned robot delivery trajectory.
 */
export function evaluateHRISafety({ distanceM, speedMps = 0.9, humansNearby = 1, eStop = false, isVip = false }) {
  const effectiveSpeed = eStop
    ? 0
    : humansNearby > 0
      ? Math.min(speedMps, 0.65) // Adaptive slowdown in human proximity
      : Math.min(speedMps, SAFETY_LIMITS.maxSpeedMps);
  const etaSec = effectiveSpeed > 0 ? Math.round((distanceM / effectiveSpeed) * 10) / 10 : Infinity;
  const trustScore = eStop
    ? 100
    : Math.max(40, Math.min(99, Math.round(92 - Math.max(0, speedMps - 0.8) * 35 + (isVip ? 3 : 0) - humansNearby * 4)));
  const status = eStop ? 'E-STOP ACTIVE' : humansNearby > 0 ? 'SLOWDOWN (HRI)' : 'NOMINAL';
  return { effectiveSpeed, etaSec, trustScore, status };
}
