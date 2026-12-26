/**
 * CanteenOS Prep-Station Memory & Page Replacement Lab
 * Compares FIFO, LRU, LFU, Clock (Second-Chance), and Optimal (Belady's).
 */

import { compareAllPageAlgorithms, PAGE_ALGORITHMS, simulatePageReplacement } from '../core/memory.js';
import { generateReferenceString, generateWorkload } from '../core/prng.js';
import { renderBarChartSVG, renderLineChartSVG } from './charts.js';

export function mountMemoryCacheView(root) {
  let frames = 4;
  let activeAlgo = 'lru';
  let refString = generateReferenceString(generateWorkload({ profile: 'heavy_tail', numJobs: 14, seed: 42 }), 77);

  function render() {
    const all = compareAllPageAlgorithms(refString, frames);
    const active = simulatePageReplacement(refString, frames, activeAlgo);
    const chartData = all.map((r) => {
      const meta = PAGE_ALGORITHMS.find((a) => a.id === r.algoId);
      return {
        name: meta.name,
        hitRatePct: r.hitRatePct,
        faults: r.faults,
        novel: r.algoId === 'optimal',
        color: r.algoId === 'optimal' ? '#22c55e' : r.algoId === 'lru' ? '#f59e0b' : r.algoId === 'clock' ? '#a78bfa' : '#60a5fa',
      };
    });

    const stepRows = active.steps
      .map(
        (s) => `
        <tr>
          <td class="num">${s.step}</td>
          <td><strong>${s.page}</strong></td>
          <td class="${s.hit ? 'frame-hit' : 'frame-fault'}">${s.hit ? 'HIT' : 'FAULT'}</td>
          <td>${s.evicted ? `<code>${s.evicted}</code>` : '—'}</td>
          <td><code>[${s.frames.join(' | ')}]</code></td>
        </tr>`
      )
      .join('');

    const frameRange = [1, 2, 3, 4, 5, 6, 7];
    const beladySeries = [
      { id: 'fifo', name: 'FIFO', color: '#ef4444' },
      { id: 'lru', name: 'LRU', color: '#f59e0b' },
      { id: 'optimal', name: 'Optimal', color: '#22c55e' },
    ].map((a) => ({
      name: a.name,
      color: a.color,
      values: frameRange.map((fc) => simulatePageReplacement(refString, fc, a.id).faults),
    }));
    const fifoVals = beladySeries[0].values;
    const hasBelady = fifoVals.some((v, i) => i > 0 && v > fifoVals[i - 1]);

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Prep-Station Memory &amp; Page Replacement Lab</h1>
          <p>Models the chef's finite ingredient staging counter as physical RAM frames. Compare <strong>FIFO, LRU, LFU, Clock (Second-Chance)</strong>, and <strong>Optimal (Belady's lower bound)</strong> — plus live <strong>Belady's Anomaly Detection</strong>.</p>
        </div>
        <div class="btn-row">
          <button class="btn btn-red" data-act="belady">Load Belady Sequence</button>
          <button class="btn btn-secondary" data-act="regen">New Reference String</button>
        </div>
      </div>

      <div class="card">
        <div class="control-bar" style="grid-template-columns: 180px 180px 1fr;">
          <div>
            <label class="field-label" for="mem-frames">RAM Frames</label>
            <select id="mem-frames">${[2, 3, 4, 5, 6, 7, 8].map((n) => `<option value="${n}" ${n === frames ? 'selected' : ''}>${n} Frames</option>`).join('')}</select>
          </div>
          <div>
            <label class="field-label" for="mem-algo">Trace Algorithm</label>
            <select id="mem-algo">${PAGE_ALGORITHMS.map((a) => `<option value="${a.id}" ${a.id === activeAlgo ? 'selected' : ''}>${a.name}</option>`).join('')}</select>
          </div>
          <div>
            <label class="field-label" for="mem-refs">Ingredient Reference String (comma-separated)</label>
            <input type="text" id="mem-refs" value="${refString.join(', ')}" />
          </div>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-label">References</div><div class="kpi-value c-blue">${refString.length}</div></div>
        <div class="kpi"><div class="kpi-label">Cache Hits (${activeAlgo.toUpperCase()})</div><div class="kpi-value c-green">${active.hits}</div><div class="kpi-sub">Hit rate: ${active.hitRatePct}%</div></div>
        <div class="kpi"><div class="kpi-label">Page Faults (${activeAlgo.toUpperCase()})</div><div class="kpi-value c-red">${active.faults}</div><div class="kpi-sub">Fault rate: ${active.faultRatePct}%</div></div>
        <div class="kpi"><div class="kpi-label">Optimal Lower Bound</div><div class="kpi-value c-amber">${all.find((a) => a.algoId === 'optimal').faults}</div><div class="kpi-sub">Minimum possible faults</div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          ${renderBarChartSVG(chartData, { valueKey: 'hitRatePct', unit: '%', title: 'Cache Hit Rate Comparison', lowerIsBetter: false })}
        </div>
        <div class="card">
          ${renderBarChartSVG(chartData, { valueKey: 'faults', unit: '', title: 'Total Page Faults', lowerIsBetter: true })}
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>Belady's Anomaly Detector (Page Faults vs Frame Count 1–7)</span>
          <span class="badge ${hasBelady ? 'badge-danger' : 'badge-novel'}">${hasBelady ? 'ANOMALY DETECTED (FIFO ↑)' : 'Monotonic (No Anomaly)'}</span>
        </div>
        ${renderLineChartSVG(beladySeries, frameRange.map((f) => `F=${f}`), { title: 'FIFO vs LRU vs Optimal Stack Property Check', yLabel: 'Page Faults' })}
      </div>

      <div class="card">
        <div class="card-title"><span>Step-by-Step Frame Table (${activeAlgo.toUpperCase()}, ${frames} Frames)</span></div>
        <div class="table-wrap" style="max-height:360px;overflow-y:auto;">
          <table class="data-table">
            <thead><tr><th class="num">#</th><th>Ingredient</th><th>Outcome</th><th>Evicted</th><th>Staging Frames</th></tr></thead>
            <tbody>${stepRows}</tbody>
          </table>
        </div>
      </div>
    `;

    root.querySelector('#mem-frames').addEventListener('change', (e) => { frames = Number(e.target.value); render(); });
    root.querySelector('#mem-algo').addEventListener('change', (e) => { activeAlgo = e.target.value; render(); });
    root.querySelector('#mem-refs').addEventListener('change', (e) => {
      const parsed = e.target.value.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
      if (parsed.length) { refString = parsed; render(); }
    });
    root.querySelector('[data-act="belady"]').addEventListener('click', () => {
      refString = ['1', '2', '3', '4', '1', '2', '5', '1', '2', '3', '4', '5'];
      frames = 3;
      activeAlgo = 'fifo';
      render();
    });
    root.querySelector('[data-act="regen"]').addEventListener('click', () => {
      const seed = Math.floor(Math.random() * 10000);
      refString = generateReferenceString(generateWorkload({ profile: 'heavy_tail', numJobs: 14, seed }), seed + 1);
      render();
    });
  }

  render();
}
