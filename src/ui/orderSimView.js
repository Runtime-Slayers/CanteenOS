/**
 * CanteenOS Live Interactive Scheduler View
 * Preserves multi-customer VIP seating + multi-stage ordering (Starters/Rice/Desserts)
 * and upgrades it with multi-core selection, context-switch cost, 7 algorithms,
 * TRUE slice-level Gantt chart, PCB Inspector, and Kernel Event Trace.
 */

import { ALGORITHMS, DEFAULT_CONFIG, MENU_CATALOG, STAGE_ICONS, STAGE_NAMES } from '../core/constants.js';
import { simulateSchedule } from '../core/scheduler.js';
import { renderGanttHTML } from './gantt.js';
import { showToast } from './app.js';

export function mountOrderSimView(root) {
  const state = {
    algoId: 'chronopass',
    cores: 3,
    csCost: 2,
    rrQuantum: 10,
    arrivalGap: 5,
    customers: [
      { pid: 'P1', name: 'Table 01 (Royal)', vip: true, items: ['Truffle Tartlet', 'Saffron Consommé', 'Seared Turbot', 'Royal Truffle Biryani', 'Gold-Leaf Lava Cake'] },
      { pid: 'P2', name: 'Table 02 (Anonymous)', vip: false, items: ['Yuzu Caviar Bite', 'Scallop Crudo', 'Charcoal Lamb Kebab', 'Aged Comté Course'] },
      { pid: 'P3', name: 'Table 03 (Atelier)', vip: false, items: ['Heirloom Salad', 'Smoked Dashi Velouté', 'A5 Wagyu Jus', 'Bergamot Sorbet', '72% Cocoa Fondant'] },
    ],
  };

  function findMenuItem(name) {
    for (let si = 0; si < STAGE_NAMES.length; si++) {
      const stage = STAGE_NAMES[si];
      const match = Object.values(MENU_CATALOG[stage]).find((x) => x.name === name);
      if (match) return { ...match, stageName: stage, stageIdx: si };
    }
    return null;
  }

  function buildJobsFromCustomers() {
    const ordered = [...state.customers].sort((a, b) => Number(b.vip) - Number(a.vip));
    const jobs = [];
    let jid = 1;
    ordered.forEach((c, idx) => {
      const arr = idx * state.arrivalGap;
      c.items.forEach((itemName) => {
        const item = findMenuItem(itemName);
        if (!item) return;
        const slaBudget = Math.max(item.sla, Math.round(item.burst * DEFAULT_CONFIG.slaMultiplier));
        jobs.push({
          jobId: `J${jid++}`,
          pid: `P${idx + 1}`,
          customerName: c.name,
          itemName: item.name,
          emoji: item.emoji,
          stageIdx: item.stageIdx,
          stageName: item.stageName,
          station: item.station,
          ingredient: item.ingredient,
          burst: item.burst,
          arrival: arr,
          slaBudget,
          deadline: arr + slaBudget,
          vip: c.vip,
        });
      });
    });
    return jobs;
  }

  function render() {
    const jobs = buildJobsFromCustomers();
    const sim = simulateSchedule(jobs, state.algoId, {
      cores: state.cores,
      contextSwitchCost: state.csCost,
      rrQuantum: state.rrQuantum,
    });
    const baseline = simulateSchedule(jobs, 'srtf', {
      cores: state.cores,
      contextSwitchCost: state.csCost,
      rrQuantum: state.rrQuantum,
    });
    const fcfs = simulateSchedule(jobs, 'fcfs', {
      cores: state.cores,
      contextSwitchCost: state.csCost,
    });
    const maxScale = Math.max(sim.metrics.makespan, baseline.metrics.makespan, fcfs.metrics.makespan, 1);
    const algoMeta = ALGORITHMS.find((a) => a.id === state.algoId);

    const custCards = state.customers
      .map((c, ci) => {
        const stageSections = STAGE_NAMES.map((sn, si) => {
          const pills = Object.values(MENU_CATALOG[sn])
            .map((item) => {
              const sel = c.items.includes(item.name);
              return `<button class="menu-pill ${sel ? 'selected' : ''}" data-act="toggle" data-ci="${ci}" data-item="${item.name}">
                <span>${item.emoji} ${item.name}</span>
                <span class="burst-tag">${item.burst}s</span>
              </button>`;
            })
            .join('');
          return `<div style="margin-top:8px;"><div style="font-size:0.68rem;color:#64748b;text-transform:uppercase;font-weight:700;">${STAGE_ICONS[si]} ${sn}</div><div class="menu-pills">${pills}</div></div>`;
        }).join('');

        return `
          <div class="cust-card">
            <div class="cust-head">
              <div>
                <strong>${c.name}</strong>
                <span class="badge ${c.vip ? 'badge-vip' : 'badge-normal'}" style="margin-left:6px;">${c.vip ? 'VIP' : 'Normal'}</span>
              </div>
              <div class="btn-row" style="gap:5px;">
                <button class="btn btn-secondary" style="padding:4px 8px;font-size:0.71rem;" data-act="vip" data-ci="${ci}">${c.vip ? 'Set Normal' : 'Make VIP'}</button>
                ${state.customers.length > 1 ? `<button class="btn btn-red" style="padding:4px 8px;font-size:0.71rem;" data-act="remove" data-ci="${ci}">×</button>` : ''}
              </div>
            </div>
            ${stageSections}
            <div style="font-size:0.72rem;color:#94a3b8;margin-top:9px;">
              Selected: <strong>${c.items.length}</strong> dishes · Arrival: <code>T=${ci * state.arrivalGap}s</code>
            </div>
          </div>
        `;
      })
      .join('');

    const pcbRows = sim.jobs
      .map(
        (j) => `
        <tr class="${j.vip ? 'highlight-row' : ''}">
          <td><strong>${j.jobId}</strong></td>
          <td>${j.pid} ${j.vip ? '<span class="badge badge-vip">VIP</span>' : ''}</td>
          <td>${j.emoji} ${j.itemName}</td>
          <td>${j.stageName}</td>
          <td class="num">C${j.lastCore}</td>
          <td class="num">${j.arrival}s</td>
          <td class="num">${j.burst}s</td>
          <td class="num">${j.startTime}s</td>
          <td class="num">${j.completion}s</td>
          <td class="num">${j.turnaround}s</td>
          <td class="num" style="color:var(--accent);font-weight:700;">${j.wait}s</td>
          <td class="num">${j.response}s</td>
          <td class="num">${j.preemptions}</td>
          <td>${j.slaMet ? '<span class="badge badge-novel">MET</span>' : '<span class="badge badge-danger">MISS</span>'}</td>
        </tr>`
      )
      .join('');

    const eventRows = sim.events
      .slice(0, 80)
      .map((e) => {
        const col =
          e.type === 'PREEMPT' ? '#f59e0b' :
          e.type === 'CONTEXT_SWITCH' ? '#f472b6' :
          e.type === 'COMPLETE' ? '#22c55e' :
          e.type === 'BOOST' ? '#a78bfa' : '#60a5fa';
        return `<div class="ev-row"><span class="ev-t">T=${e.time}s</span><span class="ev-type" style="color:${col};">${e.type}</span><span>${e.msg}</span></div>`;
      })
      .join('');

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Live Multi-Core Canteen OS Scheduler</h1>
          <p>Configure customer priority seating, multi-stage orders, parallel chef cores, and context-switch overhead. Visualizes <strong>exact preempted execution slices</strong> (fixing the v3 Gantt bug) plus live PCB state and kernel trace.</p>
        </div>
        <div class="btn-row">
          <button class="btn btn-secondary" data-act="add-cust">+ Add Customer</button>
          <button class="btn btn-primary" data-act="rerender">Re-Run Kernel</button>
        </div>
      </div>

      <div class="card">
        <div class="control-bar">
          <div>
            <label class="field-label" for="sim-algo">Scheduler Algorithm</label>
            <select id="sim-algo">
              ${ALGORITHMS.map((a) => `<option value="${a.id}" ${a.id === state.algoId ? 'selected' : ''}>${a.name}${a.novel ? ' ★ (Proposed)' : ''}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label" for="sim-cores">Kitchen Cores (Stations)</label>
            <select id="sim-cores">
              ${[1, 2, 3, 4].map((n) => `<option value="${n}" ${n === state.cores ? 'selected' : ''}>${n} Core${n > 1 ? 's' : ''}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label" for="sim-cs">Context Switch Cost (c_s)</label>
            <input type="number" id="sim-cs" min="0" max="10" value="${state.csCost}" />
          </div>
          <div>
            <label class="field-label" for="sim-rr">RR Quantum (q)</label>
            <input type="number" id="sim-rr" min="2" max="40" value="${state.rrQuantum}" />
          </div>
          <div>
            <label class="field-label" for="sim-gap">Arrival Gap (s)</label>
            <input type="number" id="sim-gap" min="0" max="20" value="${state.arrivalGap}" />
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>Active Sessions &amp; Multi-Stage Orders (${state.customers.length} customers · ${jobs.length} dish threads)</span>
          <span class="badge badge-muted">VIPs prioritized at seating</span>
        </div>
        <div class="cust-grid">${custCards}</div>
      </div>

      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-label">Mean Wait (${algoMeta.name})</div><div class="kpi-value c-amber">${sim.metrics.avgWait}s</div><div class="kpi-sub">FCFS: ${fcfs.metrics.avgWait}s · SRTF: ${baseline.metrics.avgWait}s</div></div>
        <div class="kpi"><div class="kpi-label">p95 Tail Wait</div><div class="kpi-value c-blue">${sim.metrics.p95Wait}s</div><div class="kpi-sub">Max: ${sim.metrics.maxWait}s</div></div>
        <div class="kpi"><div class="kpi-label">Jain's Fairness J</div><div class="kpi-value c-green">${sim.metrics.jainsIndex.toFixed(4)}</div><div class="kpi-sub">Range (0, 1.0]</div></div>
        <div class="kpi"><div class="kpi-label">SLA Miss Rate</div><div class="kpi-value ${sim.metrics.slaMissRate > 40 ? 'c-red' : 'c-green'}">${sim.metrics.slaMissRate}%</div><div class="kpi-sub">VIP avg wait: ${sim.metrics.vipAvgWait}s</div></div>
        <div class="kpi"><div class="kpi-label">Context Switches</div><div class="kpi-value c-purple">${sim.metrics.contextSwitches}</div><div class="kpi-sub">Overhead: ${sim.metrics.overheadPct}%</div></div>
        <div class="kpi"><div class="kpi-label">Core Utilization</div><div class="kpi-value c-green">${sim.metrics.utilizationPct}%</div><div class="kpi-sub">Makespan: ${sim.metrics.makespan}s</div></div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>True Slice-Level Multi-Core Gantt Comparison</span>
          <span class="badge badge-novel">Exact Preemption + CS Overhead</span>
        </div>
        ${renderGanttHTML(sim, { title: `${algoMeta.name} — ${algoMeta.fullName}`, maxScale })}
        ${state.algoId !== 'srtf' ? renderGanttHTML(baseline, { title: 'SRTF Baseline (No Aging / No Hysteresis)', maxScale }) : ''}
        ${state.algoId !== 'fcfs' ? renderGanttHTML(fcfs, { title: 'FCFS Baseline (Non-Preemptive)', maxScale }) : ''}
      </div>

      <div class="card">
        <div class="card-title"><span>PCB (Process Control Block) Inspector</span><span class="badge badge-muted">7-State Kernel Output</span></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Job</th><th>PID</th><th>Dish</th><th>Stage</th><th class="num">Core</th>
                <th class="num">Arr</th><th class="num">Burst</th><th class="num">Start</th>
                <th class="num">CT</th><th class="num">TA</th><th class="num">Wait</th>
                <th class="num">Resp</th><th class="num">Preempts</th><th>SLA</th>
              </tr>
            </thead>
            <tbody>${pcbRows}</tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-title"><span>Kernel Event Trace (first 80 events)</span><span class="badge badge-muted">${sim.events.length} total</span></div>
        <div class="event-log">${eventRows || '<div style="color:#64748b;">No events.</div>'}</div>
      </div>
    `;

    root.querySelector('#sim-algo').addEventListener('change', (e) => { state.algoId = e.target.value; render(); });
    root.querySelector('#sim-cores').addEventListener('change', (e) => { state.cores = Number(e.target.value); render(); });
    root.querySelector('#sim-cs').addEventListener('change', (e) => { state.csCost = Math.max(0, Number(e.target.value) || 0); render(); });
    root.querySelector('#sim-rr').addEventListener('change', (e) => { state.rrQuantum = Math.max(1, Number(e.target.value) || 10); render(); });
    root.querySelector('#sim-gap').addEventListener('change', (e) => { state.arrivalGap = Math.max(0, Number(e.target.value) || 5); render(); });

    root.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        if (act === 'add-cust') {
          if (state.customers.length >= 6) return showToast('Max 6 interactive customers.', '#f59e0b');
          const n = state.customers.length + 1;
          state.customers.push({ pid: `P${n}`, name: `Table 0${n}`, vip: false, items: ['Truffle Tartlet', 'Saffron Consommé', 'Seared Turbot'] });
          render();
        } else if (act === 'remove') {
          state.customers.splice(Number(btn.dataset.ci), 1);
          render();
        } else if (act === 'vip') {
          const c = state.customers[Number(btn.dataset.ci)];
          c.vip = !c.vip;
          render();
        } else if (act === 'toggle') {
          const c = state.customers[Number(btn.dataset.ci)];
          const item = btn.dataset.item;
          const idx = c.items.indexOf(item);
          if (idx >= 0) c.items.splice(idx, 1);
          else c.items.push(item);
          render();
        } else if (act === 'rerender') {
          render();
          showToast('Kernel simulation updated.');
        }
      });
    });
  }

  render();
}
