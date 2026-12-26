/**
 * CanteenOS Architecture, Formal Theory, Experimental Results & Paper Studio View
 */

export async function mountTheoryPaperView(root) {
  let resultsHtml = '<p style="color:#94a3b8;font-size:0.83rem;">Run <code>node scripts/run_benchmarks.mjs</code> to populate experimental results.</p>';
  try {
    const resp = await fetch('docs/experimental_results.json');
    if (resp.ok) {
      const data = await resp.json();
      const ht = data.profiles?.heavy_tail || [];
      const ab = data.ablation || [];
      resultsHtml = `
        <p style="font-size:0.8rem;color:#94a3b8;margin-bottom:10px;">
          Loaded reproducible snapshot: <strong>${data.experiment.trials} trials</strong> × <strong>${data.experiment.numJobs} jobs</strong> · <strong>${data.experiment.cores} cores</strong> · <code>c_s=${data.experiment.contextSwitchCost}s</code> · Base Seed <code>${data.experiment.baseSeed}</code>
        </p>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Algorithm (Heavy-Tail)</th><th class="num">Mean Wait</th><th class="num">p95 Wait</th><th class="num">Jain's J</th><th class="num">Starv.</th><th class="num">VIP Wait</th><th class="num">Ctx Sw.</th></tr></thead>
            <tbody>
              ${ht.map((r) => `<tr class="${r.novel ? 'highlight-row' : ''}"><td><strong>${r.name}</strong></td><td class="num">${r.avgWait} ± ${r.avgWaitCI}s</td><td class="num">${r.p95Wait}s</td><td class="num">${r.jainsIndex.toFixed(4)}</td><td class="num">${r.starvationRatio}%</td><td class="num">${r.vipAvgWait}s</td><td class="num">${r.contextSwitches}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
        <h3 style="font-size:0.88rem;margin:16px 0 8px;">Ablation Study (Adversarial, 1 Core, c_s=2s)</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Variant</th><th class="num">Mean Wait</th><th class="num">p95 Wait</th><th class="num">Jain's J</th><th class="num">Starv.</th><th class="num">Ctx Sw.</th></tr></thead>
            <tbody>
              ${ab.map((r) => `<tr class="${r.variant.includes('Full') ? 'highlight-row' : ''}"><td><strong>${r.variant}</strong></td><td class="num">${r.avgWait}s</td><td class="num">${r.p95Wait}s</td><td class="num">${r.jainsIndex.toFixed(4)}</td><td class="num">${r.starvationRatio}%</td><td class="num">${r.contextSwitches}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
    }
  } catch {
    // Graceful fallback when opened via file://
  }

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>OS Theory, Formal Model &amp; Publication Artifacts</h1>
        <p>Complete mathematical formulation of <strong>CA-A-SRTF+</strong>, cyber-physical kernel mapping, reproducible benchmark artifacts, OpenAPI 3.1 contract, and Hugging Face dataset card.</p>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title"><span>Cyber-Physical OS Kernel Mapping</span></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Canteen Entity</th><th>Operating System Construct</th></tr></thead>
            <tbody>
              <tr><td>Customer Order</td><td>Process (PCB with PID, priority, SLA deadline)</td></tr>
              <tr><td>Individual Dish</td><td>Schedulable Thread / Job (burst, stage, station)</td></tr>
              <tr><td>Chef Cooking Station</td><td>Heterogeneous CPU Core (1–4 cores + work stealing)</td></tr>
              <tr><td>Pan / Station Swap</td><td>Context Switch Overhead (<code>c_s</code> seconds)</td></tr>
              <tr><td>Same Burner / Prep Zone</td><td>CPU Cache / Thermal Affinity (<code>γ_aff</code>)</td></tr>
              <tr><td>Oven / Induction / Pass</td><td>Shared Mutexes &amp; Counting Semaphores (Banker's)</td></tr>
              <tr><td>Ingredient Counter</td><td>Physical RAM Page Frames (FIFO/LRU/LFU/Clock/Opt)</td></tr>
              <tr><td>VIP Tier / Course Order</td><td>Real-Time SLA Priority &amp; Precedence Constraints</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-title"><span>Proposed Algorithm: CA-A-SRTF+</span><span class="badge badge-novel">NOVEL</span></div>
        <p style="font-size:0.83rem;color:#cbd5e1;">Lower effective score = higher dispatch priority on core <code>k</code> at time <code>t</code>:</p>
        <div class="formula-box">agingFactor(j, t) = (1 + λ · (w_j(t) / T_SLA,j))^p

Score(j, t, k) = [ (r_j · (1 - γ_aff · I[station(j) = last(k)]) + α_s · s_j)
                   / agingFactor(j, t) ] - β_vip · v_j

Preemption Guard (Anti-Thrashing Hysteresis):
  preempt j_cur with j*  iff  Score(j*, t) &lt; Score(j_cur, t) - δ_hyst · c_s</div>
        <ul style="font-size:0.8rem;color:#94a3b8;padding-left:18px;line-height:1.75;">
          <li><strong>Bounded Starvation:</strong> As <code>w_j(t) → ∞</code>, <code>agingFactor → ∞</code>, pushing the effective score strictly toward <code>0</code> (dominating both remaining burst and stage penalty).</li>
          <li><strong>Locality Awareness:</strong> <code>γ_aff</code> discounts switching within the same cooking station, improving cache/thermal reuse.</li>
          <li><strong>Anti-Thrashing:</strong> <code>δ_hyst · c_s</code> suppresses micro-preemptions whose latency benefit does not justify the context-switch penalty.</li>
        </ul>
      </div>
    </div>

    <div class="card">
      <div class="card-title"><span>Verified Reproducible Results (from <code>docs/experimental_results.json</code>)</span></div>
      ${resultsHtml}
    </div>

    <div class="card">
      <div class="card-title"><span>Repository Deliverables &amp; Plugin Integrations</span></div>
      <div class="btn-row">
        <a class="link-pill" href="docs/paper_draft.md" target="_blank">📄 Q1 Manuscript Draft (paper_draft.md)</a>
        <a class="link-pill" href="docs/consolidated_egm_report.md" target="_blank">🦅 EGM Architecture Audit</a>
        <a class="link-pill" href="api/openapi.yaml" target="_blank">🔌 OpenAPI 3.1 Spec (Postman)</a>
        <a class="link-pill" href="api/postman_collection.json" target="_blank">📬 Postman Collection</a>
        <a class="link-pill" href="dataset/README.md" target="_blank">🤗 Hugging Face Dataset Card</a>
        <a class="link-pill" href="dataset/canteen_os_benchmarks.csv" target="_blank">📊 Benchmarks CSV</a>
      </div>
    </div>
  `;
}
