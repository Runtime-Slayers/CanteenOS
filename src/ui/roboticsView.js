/**
 * CanteenOS Robotics Planning & Human-Robot Interaction (HRI) Safety Arena
 * Bridges OS scheduling to autonomous delivery rovers using A* path planning,
 * human-proximity velocity limiting, trust scoring, and emergency E-STOP.
 */

import { evaluateHRISafety, GRID_COLS, GRID_ROWS, KITCHEN_OBSTACLES, KITCHEN_ZONES, planAStarPath, SAFETY_LIMITS } from '../core/robotics.js';
import { showToast } from './app.js';

export function mountRoboticsView(root) {
  let targetKey = 'tableA';
  let speedMps = 0.9;
  let humansNearby = 1;
  let eStop = false;

  function renderArenaSVG(path) {
    const cell = 56;
    const w = GRID_COLS * cell;
    const h = GRID_ROWS * cell;
    const obsSet = new Set(KITCHEN_OBSTACLES.map((o) => `${o.x},${o.y}`));

    let cells = '';
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const isObs = obsSet.has(`${x},${y}`);
        cells += `<rect x="${x * cell + 2}" y="${y * cell + 2}" width="${cell - 4}" height="${cell - 4}" rx="6" fill="${isObs ? '#272f46' : '#0b101d'}" stroke="${isObs ? '#475569' : '#1e293b'}"/>`;
        if (isObs) {
          cells += `<text x="${x * cell + cell / 2}" y="${y * cell + cell / 2 + 4}" text-anchor="middle" fill="#64748b" font-size="9" font-weight="700">CTR</text>`;
        }
      }
    }

    const pathLine = path.length
      ? `<polyline points="${path.map((p) => `${p.x * cell + cell / 2},${p.y * cell + cell / 2}`).join(' ')}" fill="none" stroke="${eStop ? '#ef4444' : '#22c55e'}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="8 5"/>`
      : '';

    const zones = Object.entries(KITCHEN_ZONES)
      .map(([k, z]) => {
        const cx = z.x * cell + cell / 2;
        const cy = z.y * cell + cell / 2;
        const isStart = k === 'pass';
        const isGoal = k === targetKey;
        const fill = isGoal ? '#f59e0b' : isStart ? '#60a5fa' : '#1e293b';
        return `<g transform="translate(${cx},${cy})">
          <circle r="${isGoal || isStart ? 18 : 13}" fill="${fill}" fill-opacity="0.92" stroke="#080b12" stroke-width="2"/>
          <text y="3.5" text-anchor="middle" fill="${isGoal || isStart ? '#080b12' : '#cbd5e1'}" font-size="8.5" font-weight="800">${isStart ? 'BOT' : isGoal ? 'GOAL' : k.toUpperCase().slice(0, 3)}</text>
          <text y="30" text-anchor="middle" fill="#94a3b8" font-size="7.5">${z.label}</text>
        </g>`;
      })
      .join('');

    return `<svg class="svg-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Autonomous Delivery Rover A* Path Arena">${cells}${pathLine}${zones}</svg>`;
  }

  function render() {
    const start = KITCHEN_ZONES.pass;
    const goal = KITCHEN_ZONES[targetKey];
    const plan = planAStarPath(start, goal);
    const hri = evaluateHRISafety({
      distanceM: plan.distanceM,
      speedMps,
      humansNearby,
      eStop,
      isVip: targetKey === 'tableA',
    });

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Robotics A* Planning &amp; HRI Safety Arena</h1>
          <p>Extends CanteenOS into physical actuation: after <strong>CA-A-SRTF+</strong> finishes a dish on a chef core, autonomous delivery rovers compute collision-free A* trajectories under mandatory human-vicinity speed caps (${SAFETY_LIMITS.maxSpeedMps} m/s) and watchdog heartbeat monitoring (${SAFETY_LIMITS.heartbeatMs} ms).</p>
        </div>
        <button class="btn ${eStop ? 'btn-green' : 'btn-red'}" data-act="estop">${eStop ? 'Release E-STOP' : '⚠ EMERGENCY STOP'}</button>
      </div>

      <div class="card">
        <div class="control-bar" style="grid-template-columns:1fr 1fr 1fr;">
          <div>
            <label class="field-label" for="rb-goal">Delivery Destination</label>
            <select id="rb-goal">
              <option value="tableA" ${targetKey === 'tableA' ? 'selected' : ''}>Table A (VIP Priority)</option>
              <option value="tableB" ${targetKey === 'tableB' ? 'selected' : ''}>Table B (Standard)</option>
              <option value="tableC" ${targetKey === 'tableC' ? 'selected' : ''}>Table C (North)</option>
              <option value="charge" ${targetKey === 'charge' ? 'selected' : ''}>Charging Dock</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="rb-spd">Requested Speed: ${speedMps.toFixed(2)} m/s</label>
            <input type="range" id="rb-spd" min="0.3" max="1.2" step="0.05" value="${speedMps}" style="width:100%;" />
          </div>
          <div>
            <label class="field-label" for="rb-hum">Humans Within 1.5 m: ${humansNearby}</label>
            <input type="range" id="rb-hum" min="0" max="4" step="1" value="${humansNearby}" style="width:100%;" />
          </div>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-label">Safety Controller</div><div class="kpi-value ${eStop ? 'c-red' : humansNearby > 0 ? 'c-amber' : 'c-green'}" style="font-size:1.15rem;">${hri.status}</div><div class="kpi-sub">Heartbeat: ${SAFETY_LIMITS.heartbeatMs}ms</div></div>
        <div class="kpi"><div class="kpi-label">A* Path Length</div><div class="kpi-value c-blue">${plan.distanceM} m</div><div class="kpi-sub">${plan.path.length} grid waypoints</div></div>
        <div class="kpi"><div class="kpi-label">Capped Velocity</div><div class="kpi-value c-amber">${hri.effectiveSpeed.toFixed(2)} m/s</div><div class="kpi-sub">ETA: ${Number.isFinite(hri.etaSec) ? hri.etaSec + 's' : 'HALTED'}</div></div>
        <div class="kpi"><div class="kpi-label">HRI Trust Score</div><div class="kpi-value c-green">${hri.trustScore}/100</div><div class="kpi-sub">Prox. slowdown active</div></div>
      </div>

      <div class="card">
        <div class="card-title"><span>Live Floor Grid &amp; Collision-Free A* Trajectory</span><span class="badge badge-muted">CTR = Counter Obstacle</span></div>
        <div style="background:#080b12;border:1px solid var(--border);border-radius:10px;padding:12px;">
          ${renderArenaSVG(plan.path)}
        </div>
      </div>
    `;

    root.querySelector('#rb-goal').addEventListener('change', (e) => { targetKey = e.target.value; render(); });
    root.querySelector('#rb-spd').addEventListener('input', (e) => { speedMps = Number(e.target.value); render(); });
    root.querySelector('#rb-hum').addEventListener('input', (e) => { humansNearby = Number(e.target.value); render(); });
    root.querySelector('[data-act="estop"]').addEventListener('click', () => {
      eStop = !eStop;
      showToast(eStop ? 'EMERGENCY STOP engaged — rover halted.' : 'E-STOP released.', eStop ? '#ef4444' : '#22c55e');
      render();
    });
  }

  render();
}
