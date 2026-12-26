/**
 * CanteenOS Q1 Algorithm Lab & Reproducible Monte Carlo Benchmark Suite
 */

import { ALGORITHMS, WORKLOAD_PROFILES } from '../core/constants.js';
import { exportSummaryToCSV, exportSummaryToLaTeX, runMonteCarloBenchmark, runSensitivitySweep } from '../core/benchmarks.js';
import { renderBarChartSVG, renderLatencyCDFSVG, renderParetoScatterSVG, renderRadarChartSVG, renderSensitivityHeatmapSVG } from './charts.js';
import { showToast } from './app.js';

export function mountBenchmarkView(root) {
  const state = {
    profile: 'heavy_tail',
    trials: 20,
    numJobs: 24,
    cores: 2,
    csCost: 2,
    seed: 2026,
    exportMode: 'latex',
    lastBenchmark: null,
    lastSweep: null,
  };

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function runAndRender() {
    state.lastBenchmark = runMonteCarloBenchmark({
      profile: state.profile,
      trials: state.trials,
      numJobs: state.numJobs,
      baseSeed: state.seed,
      algoIds: ALGORITHMS.map((a) => a.id),
      config: { cores: state.cores, contextSwitchCost: state.csCost },
    });
    render();
  }

  function render() {
    const bm = state.lastBenchmark;
    const rows = bm.summary
      .map(
        (r) => `
        <tr class="${r.novel ? 'highlight-row' : ''}">
          <td><strong>${r.name}</strong> ${r.novel ? '<span class="badge badge-novel">PROPOSED</span>' : ''}</td>
          <td class="num">${r.avgWait} ± ${r.avgWaitCI}s</td>
          <td class="num">${r.p95Wait} ± ${r.p95WaitCI}s</td>
          <td class="num">${r.jainsIndex.toFixed(4)}</td>
          <td class="num">${r.slaMissRate}%</td>
          <td class="num">${r.starvationRatio}%</td>
          <td class="num">${r.contextSwitches}</td>
          <td class="num">${r.vipAvgWait}s</td>
          <td class="num">${r.energyKJ} kJ</td>
          <td class="num">${r.throughput}</td>
          <td class="num">${r.algoId === 'srtf' ? '—' : `${r.cohensDvsSRTF_P95} (${r.sigVsSRTF})`}</td>
        </tr>`
      )
      .join('');

    const exportText =
      state.exportMode === 'latex'
        ? exportSummaryToLaTeX(bm)
        : state.exportMode === 'csv'
          ? exportSummaryToCSV(bm)
          : JSON.stringify(bm.summary, null, 2);

    const best = [...bm.summary].sort((a, b) => a.avgWait - b.avgWait)[0];
    const ours = bm.summary.find((r) => r.algoId === 'ca_asrtf');
    const srtf = bm.summary.find((r) => r.algoId === 'srtf');
    const vipGain = srtf.vipAvgWait > 0 ? Math.round(((srtf.vipAvgWait - ours.vipAvgWait) / srtf.vipAvgWait) * 100) : 0;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Algorithm Lab &amp; Q1 Benchmark Suite</h1>
          <p>Deterministic seeded Monte Carlo evaluation across 7 scheduling algorithms with 95% confidence intervals, Jain's Fairness Index, tail latency (p95), starvation ratio, and paired Cohen's <em>d</em> effect size.</p>
        </div>
        <div class="btn-row">
          <button class="btn btn-green" data-act="dl-csv">Export CSV</button>
          <button class="btn btn-blue" data-act="dl-json">Export JSON</button>
          <button class="btn btn-primary" data-act="run">Run Benchmark</button>
        </div>
      </div>

      <div class="card">
        <div class="control-bar">
          <div>
            <label class="field-label" for="bm-prof">Workload Profile</label>
            <select id="bm-prof">
              ${WORKLOAD_PROFILES.map((p) => `<option value="${p.id}" ${p.id === state.profile ? 'selected' : ''}>${p.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label" for="bm-trials">Trials (n)</label>
            <input type="number" id="bm-trials" min="5" max="80" value="${state.trials}" />
          </div>
          <div>
            <label class="field-label" for="bm-jobs">Jobs / Trial</label>
            <input type="number" id="bm-jobs" min="8" max="60" value="${state.numJobs}" />
          </div>
          <div>
            <label class="field-label" for="bm-cores">Cores</label>
            <select id="bm-cores">
              ${[1, 2, 3, 4].map((n) => `<option value="${n}" ${n === state.cores ? 'selected' : ''}>${n}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label" for="bm-cs">c_s (s)</label>
            <input type="number" id="bm-cs" min="0" max="8" value="${state.csCost}" />
          </div>
          <div>
            <label class="field-label" for="bm-seed">Base Seed</label>
            <input type="number" id="bm-seed" value="${state.seed}" />
          </div>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-label">Lowest Mean Wait</div><div class="kpi-value c-green">${best.name}</div><div class="kpi-sub">${best.avgWait} ± ${best.avgWaitCI}s</div></div>
        <div class="kpi"><div class="kpi-label">CA-A-SRTF+ VIP Gain</div><div class="kpi-value c-amber">${vipGain >= 0 ? '↓' : '↑'}${Math.abs(vipGain)}%</div><div class="kpi-sub">${ours.vipAvgWait}s vs SRTF ${srtf.vipAvgWait}s</div></div>
        <div class="kpi"><div class="kpi-label">CA-A-SRTF+ Jain's J</div><div class="kpi-value c-green">${ours.jainsIndex.toFixed(4)}</div><div class="kpi-sub">SRTF: ${srtf.jainsIndex.toFixed(4)}</div></div>
        <div class="kpi"><div class="kpi-label">Starvation Ratio</div><div class="kpi-value c-blue">${ours.starvationRatio}%</div><div class="kpi-sub">SRTF: ${srtf.starvationRatio}%</div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          ${renderBarChartSVG(bm.summary, {
            valueKey: 'avgWait',
            ciKey: 'avgWaitCI',
            unit: 's',
            title: `Mean Waiting Time ± 95% CI (n=${bm.trials})`,
            lowerIsBetter: true,
          })}
        </div>
        <div class="card">
          ${renderParetoScatterSVG(bm.summary)}
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          ${renderBarChartSVG(bm.summary, {
            valueKey: 'starvationRatio',
            unit: '%',
            title: 'Starvation Ratio (wait > max(45s, 2.5×burst))',
            lowerIsBetter: true,
          })}
        </div>
        <div class="card">
          ${renderBarChartSVG(bm.summary, {
            valueKey: 'contextSwitches',
            unit: '',
            title: 'Mean Context Switches per Trial',
            lowerIsBetter: true,
          })}
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          ${renderLatencyCDFSVG(bm.summary.map((s) => ({
            name: s.name,
            color: s.color,
            novel: s.novel,
            waits: (bm.rawByAlgo[s.algoId] || []).map((r) => r.avgWait),
          })), { title: `Empirical CDF of Trial Mean Wait (n=${bm.trials})` })}
        </div>
        <div class="card">
          ${renderRadarChartSVG(bm.summary)}
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          ${renderBarChartSVG(bm.summary, {
            valueKey: 'energyKJ',
            unit: ' kJ',
            title: 'Total Cyber-Physical Energy Draw (incl. Cold-Start Surge)',
            lowerIsBetter: true,
          })}
        </div>
        <div class="card">
          <div class="card-title">
            <span>Hyperparameter Sensitivity (λ × δ_hyst)</span>
            <button class="btn btn-secondary" style="padding:5px 10px;font-size:0.74rem;" data-act="sweep">Compute 5×5 Heatmap</button>
          </div>
          ${state.lastSweep
            ? renderSensitivityHeatmapSVG(state.lastSweep)
            : '<p style="color:#94a3b8;font-size:0.82rem;padding:20px 0;">Click <strong>Compute 5×5 Heatmap</strong> to run a deterministic 2D sweep over aging weight (λ) and anti-thrashing hysteresis (δ_hyst).</p>'}
        </div>
      </div>

      <div class="card">
        <div class="card-title"><span>Statistical Summary Table</span><span class="badge badge-muted">Seed ${bm.baseSeed} · Sig vs SRTF: * p&lt;0.05, ** p&lt;0.01, *** p&lt;0.001</span></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Algorithm</th><th class="num">Mean Wait</th><th class="num">p95 Wait</th>
                <th class="num">Jain's J</th><th class="num">SLA Miss</th><th class="num">Starv.</th>
                <th class="num">Ctx Sw.</th><th class="num">VIP Wait</th><th class="num">Energy</th><th class="num">Thru (j/m)</th>
                <th class="num">d / Sig</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>Publication Export</span>
          <div class="btn-row">
            <button class="btn ${state.exportMode === 'latex' ? 'btn-primary' : 'btn-secondary'}" data-exp="latex">LaTeX Booktabs</button>
            <button class="btn ${state.exportMode === 'csv' ? 'btn-primary' : 'btn-secondary'}" data-exp="csv">CSV</button>
            <button class="btn ${state.exportMode === 'json' ? 'btn-primary' : 'btn-secondary'}" data-exp="json">JSON</button>
            <button class="btn btn-green" data-act="copy-exp">Copy</button>
          </div>
        </div>
        <pre class="export-pre" id="bm-export-pre">${exportText.replace(/</g, '&lt;')}</pre>
      </div>
    `;

    root.querySelector('#bm-prof').addEventListener('change', (e) => { state.profile = e.target.value; });
    root.querySelector('#bm-trials').addEventListener('change', (e) => { state.trials = Math.max(5, Math.min(80, Number(e.target.value) || 20)); });
    root.querySelector('#bm-jobs').addEventListener('change', (e) => { state.numJobs = Math.max(8, Math.min(60, Number(e.target.value) || 24)); });
    root.querySelector('#bm-cores').addEventListener('change', (e) => { state.cores = Number(e.target.value); });
    root.querySelector('#bm-cs').addEventListener('change', (e) => { state.csCost = Math.max(0, Number(e.target.value) || 2); });
    root.querySelector('#bm-seed').addEventListener('change', (e) => { state.seed = Number(e.target.value) || 2026; });

    root.querySelector('[data-act="run"]').addEventListener('click', () => {
      runAndRender();
      showToast(`Executed ${state.trials} reproducible trials!`);
    });
    const sweepBtn = root.querySelector('[data-act="sweep"]');
    if (sweepBtn) {
      sweepBtn.addEventListener('click', () => {
        state.lastSweep = runSensitivitySweep({
          profile: state.profile,
          cores: state.cores,
          contextSwitchCost: state.csCost,
          baseSeed: state.seed,
          trials: 6,
          numJobs: Math.min(20, state.numJobs),
        });
        render();
        showToast('5×5 sensitivity heatmap computed!');
      });
    }
    root.querySelector('[data-act="dl-csv"]').addEventListener('click', () => {
      downloadFile(`canteenos_${bm.profile}.csv`, exportSummaryToCSV(bm), 'text/csv');
    });
    root.querySelector('[data-act="dl-json"]').addEventListener('click', () => {
      downloadFile(`canteenos_${bm.profile}.json`, JSON.stringify(bm.summary, null, 2), 'application/json');
    });
    root.querySelectorAll('[data-exp]').forEach((b) => {
      b.addEventListener('click', () => { state.exportMode = b.dataset.exp; render(); });
    });
    root.querySelector('[data-act="copy-exp"]').addEventListener('click', async () => {
      await navigator.clipboard.writeText(exportText);
      showToast('Copied export to clipboard!');
    });
  }

  runAndRender();
}
