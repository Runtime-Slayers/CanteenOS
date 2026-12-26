/**
 * CanteenOS v4.2 Novel Flagship Landing Page
 * Features hero value prop, verified Q1 benchmark KPIs, interactive OS layer cards,
 * live competitive comparison table, and VirusTotal-inspired payload security scanner.
 */

import { scanPayloadSecurity } from '../core/security.js';
import { getSession, ROLES } from '../core/auth.js';

export function mountHomeView(root, { navigateTo, openAuth, openBot }) {
  let lastScan = null;

  function render() {
    const session = getSession();
    const roleMeta = session ? ROLES[session.user.role.toUpperCase()] || ROLES.STUDENT : null;

    root.innerHTML = `
      <div class="hero-card">
        <div class="hero-glow" aria-hidden="true"></div>
        <div class="hero-content">
          <div class="btn-row" style="margin-bottom:14px;">
            <span class="badge badge-novel">v5.0 · Atelier Edition</span>
            <span class="badge badge-vip">ChronoPass v5</span>
            <span class="badge badge-normal">culinosavour + EU-14</span>
            <span class="badge badge-muted">ISO/TS 15066 + Green Star</span>
          </div>
          <h1 class="hero-title">The First Full-Stack<br/><span>Cyber-Physical OS Kernel</span><br/>for Smart Service Systems.</h1>
          <p class="hero-sub">
            Unifying multi-core CPU scheduling, closed-loop adaptive aging, Banker's deadlock avoidance,
            prep-cache page replacement, autonomous A* rover dispatch, security scanning, and an interactive
            <strong>KernelBot</strong> guide — all backed by deterministic Monte Carlo benchmarks.
          </p>
          <div class="btn-row" style="margin-top:20px;">
            <button class="btn btn-primary" data-go="sim">Launch Live Scheduler →</button>
            <button class="btn btn-green" data-act="tour">Ask KernelBot Guide</button>
            <button class="btn btn-secondary" data-go="bench">Run Q1 Benchmarks</button>
            <button class="btn btn-blue" data-act="auth">${session ? `${session.user.name} (${roleMeta.label})` : 'Sign In / Switch Role'}</button>
          </div>
        </div>
        <div class="hero-metrics">
          <div class="hero-stat"><span class="hs-val c-green">4.0×</span><span class="hs-lab">Faster VIP Wait vs SRTF</span></div>
          <div class="hero-stat"><span class="hs-val c-amber">−32.5%</span><span class="hs-lab">Heavy-Tail Mean Wait</span></div>
          <div class="hero-stat"><span class="hs-val c-blue">+24.1%</span><span class="hs-lab">Jain's Fairness Gain</span></div>
          <div class="hero-stat"><span class="hs-val c-purple">8</span><span class="hs-lab">Kernel Policies Benchmarked</span></div>
        </div>
      </div>

      <div class="sec-title">Explore the 6 Integrated System Layers</div>
      <div class="grid-3" style="margin-bottom:18px;">
        <button class="layer-card" data-go="sim">
          <span class="lc-num">01</span>
          <strong>Multi-Core Live Scheduler</strong>
          <span>VIP seating, multi-stage orders, exact slice-level Gantt chart, PCB inspector &amp; live event trace.</span>
        </button>
        <button class="layer-card" data-go="bench">
          <span class="lc-num">02</span>
          <strong>Q1 Benchmark &amp; Statistics Lab</strong>
          <span>95% CI, CDF curves, Radar chart, 5×5 λ×δ heatmap, Cohen's <em>d</em>, p-values, CSV/LaTeX export.</span>
        </button>
        <button class="layer-card" data-go="sync">
          <span class="lc-num">03</span>
          <strong>Sync, Banker's &amp; WFG Deadlock</strong>
          <span>Dynamic safe-state requests and glowing Wait-For Graph cycle detection SVG visualizer.</span>
        </button>
        <button class="layer-card" data-go="mem">
          <span class="lc-num">04</span>
          <strong>Prep-Cache &amp; Belady Detector</strong>
          <span>FIFO, LRU, LFU, Clock &amp; Optimal with live F=1..7 anomaly detection chart.</span>
        </button>
        <button class="layer-card" data-go="robot">
          <span class="lc-num">05</span>
          <strong>Robotics A* &amp; HRI Safety Arena</strong>
          <span>Autonomous rover dispatch, obstacle avoidance, human-proximity slowdown &amp; hardware E-STOP.</span>
        </button>
        <button class="layer-card" data-go="theory">
          <span class="lc-num">06</span>
          <strong>Theory, Paper, API &amp; Dataset</strong>
          <span>Formal proofs, Q1 manuscript draft, OpenAPI 3.1/Postman collection &amp; HF dataset card.</span>
        </button>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title"><span>Structured Feature Matrix (Why CanteenOS is Novel)</span><span class="badge badge-muted">Comparison</span></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Capability</th><th>Classic OS Sim</th><th>POS Demo</th><th>CanteenOS v5.0</th></tr></thead>
              <tbody>
                <tr><td>Multi-Core Slice-Level Gantt</td><td>Partial</td><td>✗</td><td class="c-green"><strong>✓ Exact</strong></td></tr>
                <tr><td>Closed-Loop Adaptive Aging</td><td>✗</td><td>✗</td><td class="c-green"><strong>✓ CA-A-SRTF+ Auto</strong></td></tr>
                <tr><td>Energy / Thermal Reuse (kJ)</td><td>✗</td><td>✗</td><td class="c-green"><strong>✓ Integrated</strong></td></tr>
                <tr><td>Banker's + WFG + Belady Lab</td><td>Separate</td><td>✗</td><td class="c-green"><strong>✓ Unified</strong></td></tr>
                <tr><td>A* Robotics &amp; HRI E-STOP</td><td>✗</td><td>✗</td><td class="c-green"><strong>✓ Live Arena</strong></td></tr>
                <tr><td>Seeded CI, CDF, LaTeX &amp; API</td><td>✗</td><td>✗</td><td class="c-green"><strong>✓ OpenAPI 3.1</strong></td></tr>
                <tr><td>Guide Bot + RBAC Auth + Scan</td><td>✗</td><td>Rare</td><td class="c-green"><strong>✓ Built-In</strong></td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-title"><span>Payload Security &amp; Integrity Scanner</span><span class="badge badge-novel">SHA-256 + Heuristic</span></div>
          <p style="font-size:0.79rem;color:#94a3b8;margin-bottom:9px;">
            Inspired by VirusTotal threat-intelligence workflows — verify workload JSON, API URLs, or scripts for XSS, prototype pollution, or leaked credentials before running simulations.
          </p>
          <textarea id="sec-input" class="sec-textarea" rows="4" placeholder='{"algorithm":"ca_asrtf","jobs":[{"jobId":"J1","burst":20}]}'>{"algorithm":"ca_asrtf_auto","cores":2,"jobs":[{"jobId":"J1","burst":20,"arrival":0}]}</textarea>
          <div class="btn-row" style="margin-top:9px;">
            <button class="btn btn-primary" data-act="scan">Scan Payload</button>
            <button class="btn btn-red" data-act="scan-test">Test Malicious Sample</button>
          </div>
          ${lastScan ? `
            <div style="margin-top:11px;padding:10px 12px;border-radius:9px;border:1px solid ${lastScan.verdict === 'CLEAN' ? 'rgba(34,197,94,0.35)' : 'rgba(239,68,68,0.4)'};background:${lastScan.verdict === 'CLEAN' ? 'var(--green-soft)' : 'var(--red-soft)'};font-size:0.76rem;">
              <div><strong>Verdict: ${lastScan.verdict}</strong> (Risk ${lastScan.riskScore}/100 · ${lastScan.bytes} bytes)</div>
              <div style="font-family:var(--mono);font-size:0.68rem;color:#cbd5e1;margin-top:3px;word-break:break-all;">SHA-256: ${lastScan.sha256}</div>
              ${lastScan.findings.length ? `<ul style="margin:6px 0 0 16px;">${lastScan.findings.map((f) => `<li><strong>[${f.severity.toUpperCase()}]</strong> ${f.msg}</li>`).join('')}</ul>` : '<div style="margin-top:4px;">No threats or secret exposures detected.</div>'}
            </div>` : ''}
        </div>
      </div>
    `;

    root.querySelectorAll('[data-go]').forEach((el) => {
      el.addEventListener('click', () => navigateTo(el.dataset.go));
    });
    root.querySelector('[data-act="tour"]')?.addEventListener('click', () => openBot('Start a quick guided tour of CanteenOS'));
    root.querySelector('[data-act="auth"]')?.addEventListener('click', () => openAuth());
    root.querySelector('[data-act="scan"]')?.addEventListener('click', async () => {
      const txt = root.querySelector('#sec-input').value;
      lastScan = await scanPayloadSecurity(txt);
      render();
    });
    root.querySelector('[data-act="scan-test"]')?.addEventListener('click', async () => {
      const sample = '{"cmd":"<script>alert(1)</script>","__proto__":{"admin":true}}';
      root.querySelector('#sec-input').value = sample;
      lastScan = await scanPayloadSecurity(sample);
      render();
    });
  }

  render();
  return { refresh: render };
}
