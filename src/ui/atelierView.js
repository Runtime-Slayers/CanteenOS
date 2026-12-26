/**
 * CanteenOS v5.0 — Reserved-Chair Bespoke Atelier View
 * Exclusive token-gated culinary studio integrating Agensi `culinosavour`,
 * FlavorDB2 Jaccard pairing polarity, EU-14 Ring-0 Bio-Safety, and Web Audio Sonic Seasoning.
 */

import { FLAVOR_DB } from '../core/flavorGraph.js';
import { EU_14_ALLERGENS } from '../core/allergenHaccp.js';
import { auditionSonicProfile, buildSonicProfile } from '../core/sonicEngine.js';
import { showToast } from './app.js';

export function mountAtelierView(root) {
  let verifiedChair = null;
  let selectedIngredients = ['saffron', 'truffle', 'dashi'];
  let selectedAllergens = [{ allergen: 'crustaceans', severity: 'anaphylactic' }];
  let culinaryStyle = 'Heritage Indian Tasting';
  let polarity = 0.78;
  let ambientDb = 48;
  let composition = null;

  async function verifyChair(code) {
    const resp = await fetch('/api/v1/atelier/verify-chair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chairCode: code }),
    });
    const data = await resp.json();
    if (!resp.ok || !data.verified) {
      showToast(data.error || 'Invalid chair token.', '#f87171');
      return;
    }
    verifiedChair = data.chair;
    selectedAllergens = [...(data.chair.allergenProfile || [])];
    culinaryStyle = data.chair.palateMemory?.preferredStyle || culinaryStyle;
    composition = null;
    showToast(`Unlocked ${verifiedChair.chair_code} · ${verifiedChair.guest_alias}`);
    render();
  }

  async function compose() {
    const resp = await fetch('/api/v1/atelier/culinosavour', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chairCode: verifiedChair.chair_code,
        ingredientIds: selectedIngredients,
        culinaryStyle,
        polarity,
        guestAllergens: selectedAllergens,
        ambientDb,
      }),
    });
    composition = await resp.json();
    showToast(`Composed via ${composition.executionMode}!`);
    render();
  }

  function render() {
    if (!verifiedChair) {
      root.innerHTML = `
        <div class="page-head">
          <div>
            <h1>Reserved-Chair Bespoke Atelier</h1>
            <p>Exclusively for verified Michelin-Key suite and SevenRooms reserved chairs. Backed by your Agensi <strong>culinosavour</strong> skill, FlavorDB2 molecular pairing, EU-14 Ring-0 Bio-Safety, and Crossmodal Sonic Seasoning.</p>
          </div>
        </div>
        <div class="card" style="max-width:760px;margin:0 auto;">
          <div class="card-title"><span>Verify Reserved Atelier Chair Token</span><span class="badge badge-vip">Velvet-Rope Access</span></div>
          <p style="font-size:0.84rem;color:var(--sub);margin-bottom:14px;">Select a demo reserved chair token below (or enter an OPERA / SevenRooms token):</p>
          <div class="grid-3">
            <button class="layer-card" data-chair="CHAIR-A1">
              <span class="lc-num">CHAIR-A1 · OPERA PH-01</span>
              <strong>Royal Penthouse</strong>
              <span>Severe Crustacean Allergy (Ring-0 Hard Block)</span>
            </button>
            <button class="layer-card" data-chair="CHAIR-A2">
              <span class="lc-num">CHAIR-A2 · SevenRooms</span>
              <strong>Anonymous Inspector Sim</strong>
              <span>Zero-variance parity verification mode</span>
            </button>
            <button class="layer-card" data-chair="CHAIR-A3">
              <span class="lc-num">CHAIR-A3 · KEY-408</span>
              <strong>Wellness Suite Guest</strong>
              <span>Peanut Allergy + Milk Intolerance (Ring-1 Swap)</span>
            </button>
          </div>
        </div>
      `;
      root.querySelectorAll('[data-chair]').forEach((b) => b.addEventListener('click', () => verifyChair(b.dataset.chair)));
      return;
    }

    const sonic = composition?.sonicSeasoningProfile || buildSonicProfile({ ambientDb });

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Atelier Console · ${verifiedChair.chair_code}</h1>
          <p>${verifiedChair.guest_alias} · Source: <strong>${verifiedChair.reservation_source}</strong> · Suite <code>${verifiedChair.suite_number}</code></p>
        </div>
        <button class="btn btn-secondary" data-act="lock">Switch Chair</button>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title"><span>Palate &amp; FlavorDB2 Ingredient Selection</span><span class="badge badge-novel">${selectedIngredients.length} Selected</span></div>
          <div style="margin-bottom:10px;">
            <label class="field-label" for="at-style">Culinary Style</label>
            <select id="at-style">
              ${['Heritage Indian Tasting', 'Kaiseki-French', 'Neo-Nordic', 'Molecular Avant-Garde', 'Mediterranean Coastal']
                .map((s) => `<option ${s === culinaryStyle ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div style="margin-bottom:10px;">
            <label class="field-label" for="at-pol">Pairing Polarity: ${polarity.toFixed(2)} (${polarity >= 0.5 ? 'High-Overlap Harmony' : 'Contrastive Discovery'})</label>
            <input type="range" id="at-pol" min="0" max="1" step="0.05" value="${polarity}" style="width:100%;" />
          </div>
          <div class="menu-pills">
            ${FLAVOR_DB.map((ing) => `<button class="menu-pill ${selectedIngredients.includes(ing.id) ? 'selected' : ''}" data-ing="${ing.id}">${ing.name}</button>`).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-title"><span>EU-14 Ring-0 Bio-Safety &amp; Acoustic Calibration</span></div>
          <p style="font-size:0.77rem;color:var(--sub);margin-bottom:8px;">Click any EU-14 allergen to toggle Ring-0 Anaphylactic Hard Block:</p>
          <div class="menu-pills" style="margin-bottom:14px;">
            ${EU_14_ALLERGENS.map((a) => {
              const active = selectedAllergens.some((x) => x.allergen === a.id);
              return `<button class="menu-pill ${active ? 'selected' : ''}" style="${active ? 'border-color:var(--red);color:var(--red);background:var(--red-soft);' : ''}" data-alg="${a.id}">${a.label}</button>`;
            }).join('')}
          </div>
          <label class="field-label" for="at-db">Dining Room Ambient Noise: ${ambientDb} dB</label>
          <input type="range" id="at-db" min="30" max="95" step="1" value="${ambientDb}" style="width:100%;" />
          <div style="font-size:0.75rem;color:var(--sub);margin:8px 0 12px;">${sonic.compensation}</div>
          <div class="btn-row">
            <button class="btn btn-secondary" data-act="audition">♪ Audition Course Soundscape (${sonic.key})</button>
            <button class="btn btn-primary" data-act="compose">Compose with culinosavour</button>
          </div>
        </div>
      </div>

      ${composition ? `
        <div class="card" style="border-color:var(--accent);">
          <div class="card-title">
            <span>${composition.dishTitle}</span>
            <div class="btn-row">
              <span class="badge ${composition.bioSafetyCertificate.verifiedSafe ? 'badge-novel' : 'badge-danger'}">${composition.bioSafetyCertificate.ringStatus}</span>
              <span class="badge badge-muted">${composition.executionMode}</span>
            </div>
          </div>
          <p style="font-size:0.86rem;color:var(--text);margin-bottom:12px;">${composition.tastingNarrative}</p>
          <div class="kpi-grid">
            <div class="kpi"><div class="kpi-label">Jaccard Overlap</div><div class="kpi-value c-amber">${composition.molecularPairingReport.averageJaccard}</div><div class="kpi-sub">Shared: ${composition.molecularPairingReport.sharedVolatiles.slice(0, 3).join(', ') || '—'}</div></div>
            <div class="kpi"><div class="kpi-label">Calories / Protein</div><div class="kpi-value c-green">${composition.macrosPerServing.calories_kcal} kcal</div><div class="kpi-sub">${composition.macrosPerServing.protein_g}g P · ${composition.macrosPerServing.carbs_g}g C · ${composition.macrosPerServing.fats_g}g F</div></div>
            <div class="kpi"><div class="kpi-label">Pantry Utilization</div><div class="kpi-value c-amber">${composition.pantryUtilizationPct}%</div><div class="kpi-sub">Zero-waste target</div></div>
            <div class="kpi"><div class="kpi-label">Sonic Seasoning</div><div class="kpi-value c-green" style="font-size:1.1rem;">${composition.sonicSeasoningProfile.baseHz} Hz</div><div class="kpi-sub">${composition.sonicSeasoningProfile.key} · ${composition.sonicSeasoningProfile.bpm} BPM</div></div>
          </div>
          <div style="font-size:0.79rem;color:var(--sub);margin-bottom:10px;">
            <strong>Sommelier:</strong> ${composition.beveragePairing.sommelier} &nbsp;|&nbsp; <strong>Zero-Proof:</strong> ${composition.beveragePairing.zeroProof}
          </div>
          <div class="btn-row">
            <button class="btn btn-green" data-act="approve">Chef-de-Cuisine Approve &amp; Persist (SQLite)</button>
          </div>
        </div>
      ` : ''}
    `;

    root.querySelector('[data-act="lock"]')?.addEventListener('click', () => { verifiedChair = null; composition = null; render(); });
    root.querySelector('#at-style')?.addEventListener('change', (e) => { culinaryStyle = e.target.value; });
    root.querySelector('#at-pol')?.addEventListener('input', (e) => { polarity = Number(e.target.value); render(); });
    root.querySelector('#at-db')?.addEventListener('input', (e) => { ambientDb = Number(e.target.value); render(); });
    root.querySelectorAll('[data-ing]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.ing;
      const idx = selectedIngredients.indexOf(id);
      if (idx >= 0 && selectedIngredients.length > 1) selectedIngredients.splice(idx, 1);
      else if (idx < 0) selectedIngredients.push(id);
      render();
    }));
    root.querySelectorAll('[data-alg]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.alg;
      const idx = selectedAllergens.findIndex((x) => x.allergen === id);
      if (idx >= 0) selectedAllergens.splice(idx, 1);
      else selectedAllergens.push({ allergen: id, severity: 'anaphylactic' });
      render();
    }));
    root.querySelector('[data-act="audition"]')?.addEventListener('click', () => {
      auditionSonicProfile(sonic);
      showToast(`Playing ${sonic.key} crossmodal soundscape...`);
    });
    root.querySelector('[data-act="compose"]')?.addEventListener('click', compose);
    root.querySelector('[data-act="approve"]')?.addEventListener('click', async () => {
      await fetch('/api/v1/atelier/approve-fire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: composition.orderId }),
      });
      showToast(`Approved & persisted order #${composition.orderId} into SQLite WAL ledger!`);
    });
  }

  render();
}
