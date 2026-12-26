/**
 * CanteenOS Synchronization, Deadlock Avoidance (Banker's Algorithm) & Wait-For-Graph Lab
 */

import { DEFAULT_BANKERS_SCENARIO } from '../core/constants.js';
import { checkSafety, detectDeadlockCycle, evaluateResourceRequest } from '../core/bankers.js';
import { showToast } from './app.js';

export function mountSyncDeadlockView(root) {
  let resources = structuredClone(DEFAULT_BANKERS_SCENARIO.resources);
  let processes = structuredClone(DEFAULT_BANKERS_SCENARIO.processes);
  let reqPid = 'P3';
  let reqVec = [0, 1, 0, 0];
  let lastDecision = null;
  let wfgPreset = 'safe';

  const wfgPresets = {
    safe: { P1: ['P2'], P2: ['P3'], P3: ['P4'], P4: [] },
    deadlock: { P1: ['P2'], P2: ['P3'], P3: ['P4'], P4: ['P1'] },
  };

  function renderWFGSVG(wfg, cycle) {
    const nodes = Object.keys(wfg);
    const cx = 190, cy = 96, r = 64;
    const pos = {};
    nodes.forEach((n, i) => {
      const ang = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
      pos[n] = { x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r };
    });
    const cycleEdges = new Set();
    for (let i = 0; i < cycle.length - 1; i++) cycleEdges.add(`${cycle[i]}->${cycle[i + 1]}`);

    let edges = '';
    nodes.forEach((u) => {
      (wfg[u] || []).forEach((v) => {
        const a = pos[u], b = pos[v];
        if (!a || !b) return;
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        const x1 = a.x + (dx / len) * 20, y1 = a.y + (dy / len) * 20;
        const x2 = b.x - (dx / len) * 22, y2 = b.y - (dy / len) * 22;
        const hot = cycleEdges.has(`${u}->${v}`);
        edges += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${hot ? '#ef4444' : '#60a5fa'}" stroke-width="${hot ? 3 : 2}" marker-end="url(#${hot ? 'arrRed' : 'arrBlue'})"/>`;
      });
    });

    const circles = nodes
      .map((n) => {
        const hot = cycle.includes(n);
        return `<g transform="translate(${pos[n].x.toFixed(1)}, ${pos[n].y.toFixed(1)})">
          <circle r="19" fill="${hot ? '#3f151b' : '#13192b'}" stroke="${hot ? '#ef4444' : '#60a5fa'}" stroke-width="${hot ? 2.5 : 1.8}"/>
          <text y="4" text-anchor="middle" fill="#e6ecf7" font-size="11" font-weight="800">${n}</text>
        </g>`;
      })
      .join('');

    return `<svg class="svg-chart" viewBox="0 0 380 192" role="img" aria-label="Wait-For Graph">
      <defs>
        <marker id="arrBlue" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#60a5fa"/></marker>
        <marker id="arrRed" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#ef4444"/></marker>
      </defs>
      ${edges}${circles}
    </svg>`;
  }

  function render() {
    const safety = checkSafety(resources, processes);
    const wfgRes = detectDeadlockCycle(wfgPresets[wfgPreset]);

    const matRows = processes
      .map(
        (p, i) => `
        <tr>
          <td><strong>${p.pid}</strong></td>
          <td>${p.label}</td>
          <td><code>[${p.allocation.join(', ')}]</code></td>
          <td><code>[${p.max.join(', ')}]</code></td>
          <td><code>[${safety.need[i].join(', ')}]</code></td>
        </tr>`
      )
      .join('');

    const stepRows = safety.steps
      .map(
        (s) => `
        <tr>
          <td class="num">${s.step}</td>
          <td><strong>${s.pid}</strong> (${s.label})</td>
          <td><code>[${s.need.join(', ')}]</code> ≤ <code>[${s.workBefore.join(', ')}]</code></td>
          <td>+<code>[${s.release.join(', ')}]</code> → <code>[${s.workAfter.join(', ')}]</code></td>
        </tr>`
      )
      .join('');

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Concurrency, Deadlock Avoidance &amp; Banker's Algorithm</h1>
          <p>Models shared kitchen mutexes/semaphores (Convection Oven, Induction Burner, Prep Station, Plating Pass). Test dynamic resource requests against Banker's safety invariant and detect circular waits via Wait-For Graph DFS.</p>
        </div>
        <button class="btn btn-secondary" data-act="reset">Reset Scenario</button>
      </div>

      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-label">System Safety State</div><div class="kpi-value ${safety.safe ? 'c-green' : 'c-red'}">${safety.safe ? 'SAFE' : 'UNSAFE'}</div><div class="kpi-sub">${safety.safe ? `Seq: <${safety.sequence.join('→')}>` : 'Deadlock possible'}</div></div>
        <div class="kpi"><div class="kpi-label">Available Vector</div><div class="kpi-value c-blue" style="font-family:var(--mono);font-size:1.18rem;">[${safety.available.join(', ')}]</div><div class="kpi-sub">R0 Oven · R1 Burner · R2 Prep · R3 Pass</div></div>
        <div class="kpi"><div class="kpi-label">WFG Deadlock Check</div><div class="kpi-value ${wfgRes.deadlock ? 'c-red' : 'c-green'}">${wfgRes.deadlock ? 'CYCLE' : 'ACYCLIC'}</div><div class="kpi-sub">${wfgRes.deadlock ? wfgRes.cycle.join(' → ') : 'No circular wait'}</div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title"><span>Allocation / Max / Need Matrices</span></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>PID</th><th>Order</th><th>Allocation</th><th>Max</th><th>Need (Max−Alloc)</th></tr></thead>
              <tbody>${matRows}</tbody>
            </table>
          </div>
          <div style="margin-top:12px;font-size:0.75rem;color:#94a3b8;">
            Totals: ${resources.map((r) => `<strong>${r.id}</strong>=${r.total} (${r.name})`).join(' · ')}
          </div>
        </div>

        <div class="card">
          <div class="card-title"><span>Submit Dynamic Resource Request</span></div>
          <div class="control-bar" style="grid-template-columns:1fr 1fr;">
            <div>
              <label class="field-label" for="bk-pid">Requesting Process</label>
              <select id="bk-pid">${processes.map((p) => `<option value="${p.pid}" ${p.pid === reqPid ? 'selected' : ''}>${p.pid} — ${p.label}</option>`).join('')}</select>
            </div>
            <div>
              <label class="field-label" for="bk-vec">Request [R0,R1,R2,R3]</label>
              <input type="text" id="bk-vec" value="${reqVec.join(',')}" />
            </div>
          </div>
          <div class="btn-row" style="margin-top:12px;">
            <button class="btn btn-primary" data-act="request">Evaluate &amp; Grant If Safe</button>
            <button class="btn btn-secondary" data-act="demo-unsafe">Try Risky Request</button>
          </div>
          ${lastDecision ? `
            <div style="margin-top:12px;padding:11px;border-radius:9px;border:1px solid ${lastDecision.granted ? 'rgba(34,197,94,0.35)' : 'rgba(239,68,68,0.35)'};background:${lastDecision.granted ? 'var(--green-soft)' : 'var(--red-soft)'};font-size:0.8rem;">
              <strong>${lastDecision.granted ? 'GRANTED' : 'DENIED'}:</strong> ${lastDecision.reason}
            </div>` : ''}
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title"><span>Banker's Safety Trace</span></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th class="num">#</th><th>Process</th><th>Check (Need ≤ Work)</th><th>Release → New Work</th></tr></thead>
              <tbody>${stepRows}</tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-title">
            <span>Wait-For Graph (WFG) Cycle Detector</span>
            <div class="btn-row">
              <button class="btn ${wfgPreset === 'safe' ? 'btn-green' : 'btn-secondary'}" data-wfg="safe">Safe DAG</button>
              <button class="btn ${wfgPreset === 'deadlock' ? 'btn-red' : 'btn-secondary'}" data-wfg="deadlock">Deadlock Cycle</button>
            </div>
          </div>
          <div style="background:#080b12;border:1px solid var(--border);border-radius:10px;padding:8px;margin-bottom:10px;">
            ${renderWFGSVG(wfgPresets[wfgPreset], wfgRes.cycle)}
          </div>
          <p style="font-size:0.82rem;color:#cbd5e1;">
            Result: ${wfgRes.deadlock ? `<strong class="c-red">Deadlock detected!</strong> Cycle: <code>${wfgRes.cycle.join(' → ')}</code>` : `<strong class="c-green">No cycle detected.</strong> Graph is a DAG.`}
          </p>
        </div>
      </div>
    `;

    root.querySelector('#bk-pid').addEventListener('change', (e) => { reqPid = e.target.value; });
    root.querySelector('#bk-vec').addEventListener('change', (e) => {
      const parsed = e.target.value.split(',').map((x) => parseInt(x.trim(), 10) || 0);
      while (parsed.length < resources.length) parsed.push(0);
      reqVec = parsed.slice(0, resources.length);
    });
    root.querySelector('[data-act="request"]').addEventListener('click', () => {
      const res = evaluateResourceRequest(resources, processes, reqPid, reqVec);
      lastDecision = res;
      if (res.granted && res.updatedProcesses) {
        processes = res.updatedProcesses;
        showToast(`Granted ${reqPid} [${reqVec.join(',')}] safely.`);
      } else {
        showToast('Request denied to preserve safe state.', '#ef4444');
      }
      render();
    });
    root.querySelector('[data-act="demo-unsafe"]').addEventListener('click', () => {
      reqPid = 'P2';
      reqVec = [2, 0, 0, 0];
      lastDecision = evaluateResourceRequest(resources, processes, reqPid, reqVec);
      render();
    });
    root.querySelector('[data-act="reset"]').addEventListener('click', () => {
      resources = structuredClone(DEFAULT_BANKERS_SCENARIO.resources);
      processes = structuredClone(DEFAULT_BANKERS_SCENARIO.processes);
      lastDecision = null;
      render();
    });
    root.querySelectorAll('[data-wfg]').forEach((b) => {
      b.addEventListener('click', () => { wfgPreset = b.dataset.wfg; render(); });
    });
  }

  render();
}
