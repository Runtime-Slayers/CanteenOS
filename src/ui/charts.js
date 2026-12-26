/**
 * Native Zero-Dependency SVG Charts for Scientific Comparison
 * Renders Bar Charts with 95% CI Error Bars and Fairness-Latency Pareto Scatter Plots.
 */

export function renderBarChartSVG(items, {
  valueKey,
  ciKey = null,
  unit = '',
  title = '',
  lowerIsBetter = true,
  width = 540,
  height = 250,
} = {}) {
  if (!items.length) return '';
  const padL = 94, padR = 54, padT = 30, padB = 22;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxVal = Math.max(
    ...items.map((d) => (d[valueKey] || 0) + (ciKey ? d[ciKey] || 0 : 0)),
    1
  ) * 1.12;

  const rowH = plotH / items.length;
  const barH = Math.min(22, rowH * 0.62);

  const bars = items
    .map((d, i) => {
      const val = d[valueKey] || 0;
      const ci = ciKey ? d[ciKey] || 0 : 0;
      const y = padT + i * rowH + (rowH - barH) / 2;
      const w = (val / maxVal) * plotW;
      const fill = d.color || (d.novel ? '#22c55e' : '#60a5fa');
      const ciStart = padL + (Math.max(0, val - ci) / maxVal) * plotW;
      const ciEnd = padL + ((val + ci) / maxVal) * plotW;
      const cy = y + barH / 2;

      return `
        <text x="${padL - 8}" y="${cy + 4}" text-anchor="end" fill="${d.novel ? '#22c55e' : '#cbd5e1'}" font-size="11" font-weight="${d.novel ? '800' : '600'}">${d.name}</text>
        <rect x="${padL}" y="${y}" width="${Math.max(2, w)}" height="${barH}" rx="4" fill="${fill}" fill-opacity="${d.novel ? '0.95' : '0.78'}" />
        ${ciKey && ci > 0 ? `
          <line x1="${ciStart}" y1="${cy}" x2="${ciEnd}" y2="${cy}" stroke="#f8fafc" stroke-width="1.5"/>
          <line x1="${ciStart}" y1="${cy - 4}" x2="${ciStart}" y2="${cy + 4}" stroke="#f8fafc" stroke-width="1.5"/>
          <line x1="${ciEnd}" y1="${cy - 4}" x2="${ciEnd}" y2="${cy + 4}" stroke="#f8fafc" stroke-width="1.5"/>
        ` : ''}
        <text x="${padL + Math.max(2, w) + 6}" y="${cy + 4}" fill="#e2e8f0" font-size="10.5" font-family="ui-monospace,monospace">${val}${unit}</text>
      `;
    })
    .join('');

  return `
    <svg class="svg-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}">
      <text x="${padL}" y="18" fill="#e6ecf7" font-size="12" font-weight="700">${title} <tspan fill="#64748b" font-size="10" font-weight="500">(${lowerIsBetter ? 'lower is better' : 'higher is better'})</tspan></text>
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#263150" stroke-width="1"/>
      ${bars}
    </svg>
  `;
}

export function renderParetoScatterSVG(items, {
  title = 'Fairness (Jain) vs Mean Wait (s) — Top-Left is Optimal',
  width = 540,
  height = 250,
} = {}) {
  if (!items.length) return '';
  const padL = 56, padR = 28, padT = 32, padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const minX = Math.max(0, Math.min(...items.map((d) => d.avgWait)) * 0.85);
  const maxX = Math.max(...items.map((d) => d.avgWait)) * 1.12;
  const minY = Math.max(0, Math.min(...items.map((d) => d.jainsIndex)) - 0.08);
  const maxY = Math.min(1.02, Math.max(...items.map((d) => d.jainsIndex)) + 0.06);

  const sx = (v) => padL + ((v - minX) / Math.max(1, maxX - minX)) * plotW;
  const sy = (v) => padT + plotH - ((v - minY) / Math.max(0.05, maxY - minY)) * plotH;

  const pts = items
    .map((d) => {
      const cx = sx(d.avgWait);
      const cy = sy(d.jainsIndex);
      const r = d.novel ? 9 : 6.5;
      return `
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="${d.color || '#60a5fa'}" stroke="${d.novel ? '#ffffff' : '#080b12'}" stroke-width="${d.novel ? 2 : 1.2}"/>
        <text x="${cx}" y="${cy - 12}" text-anchor="middle" fill="${d.novel ? '#22c55e' : '#cbd5e1'}" font-size="10" font-weight="${d.novel ? '800' : '600'}">${d.name}</text>
      `;
    })
    .join('');

  return `
    <svg class="svg-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}">
      <text x="${padL}" y="18" fill="#e6ecf7" font-size="12" font-weight="700">${title}</text>
      <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="#080b12" stroke="#263150" rx="6"/>
      <line x1="${padL}" y1="${padT + plotH / 2}" x2="${padL + plotW}" y2="${padT + plotH / 2}" stroke="#1e293b" stroke-dasharray="4 4"/>
      <line x1="${padL + plotW / 2}" y1="${padT}" x2="${padL + plotW / 2}" y2="${padT + plotH}" stroke="#1e293b" stroke-dasharray="4 4"/>
      <text x="${padL + plotW / 2}" y="${height - 10}" text-anchor="middle" fill="#94a3b8" font-size="10.5">Mean Wait Time (s) → lower is better</text>
      <text x="15" y="${padT + plotH / 2}" text-anchor="middle" fill="#94a3b8" font-size="10.5" transform="rotate(-90 15 ${padT + plotH / 2})">Jain's Fairness J ↑</text>
      <text x="${padL + 6}" y="${padT + 14}" fill="#22c55e" font-size="9.5" opacity="0.75">★ Optimal Frontier</text>
      ${pts}
    </svg>
  `;
}

/**
 * Publication-grade Empirical CDF of Job Waiting Times (OSDI/SOSP/JSA style).
 * curves: [{ name, color, novel, waits: number[] }]
 */
export function renderLatencyCDFSVG(curves, {
  title = 'Empirical CDF of Waiting Time (Left/Up = Better)',
  width = 540,
  height = 250,
} = {}) {
  if (!curves.length) return '';
  const padL = 50, padR = 24, padT = 32, padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxX = Math.max(10, ...curves.flatMap((c) => c.waits)) * 1.05;

  const sx = (v) => padL + (v / maxX) * plotW;
  const sy = (p) => padT + plotH - p * plotH;

  const paths = curves
    .map((c) => {
      const sorted = [...c.waits].sort((a, b) => a - b);
      if (!sorted.length) return '';
      const pts = [`M ${sx(0).toFixed(1)} ${sy(0).toFixed(1)}`];
      sorted.forEach((w, i) => {
        const p = (i + 1) / sorted.length;
        pts.push(`L ${sx(w).toFixed(1)} ${sy(p).toFixed(1)}`);
      });
      return `<path d="${pts.join(' ')}" fill="none" stroke="${c.color}" stroke-width="${c.novel ? 2.8 : 1.7}" opacity="${c.novel ? 1 : 0.78}"/>`;
    })
    .join('');

  const legend = curves
    .slice(0, 6)
    .map((c, i) => {
      const lx = padL + (i % 3) * 145;
      return `<g transform="translate(${lx}, ${padT + 10 + Math.floor(i / 3) * 13})">
        <line x1="0" y1="0" x2="12" y2="0" stroke="${c.color}" stroke-width="${c.novel ? 2.8 : 1.8}"/>
        <text x="16" y="3.5" fill="${c.novel ? '#22c55e' : '#cbd5e1'}" font-size="9" font-weight="${c.novel ? '800' : '500'}">${c.name}</text>
      </g>`;
    })
    .join('');

  return `
    <svg class="svg-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}">
      <text x="${padL}" y="18" fill="#e6ecf7" font-size="12" font-weight="700">${title}</text>
      <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="#080b12" stroke="#263150" rx="6"/>
      <line x1="${padL}" y1="${sy(0.5)}" x2="${padL + plotW}" y2="${sy(0.5)}" stroke="#1e293b" stroke-dasharray="4 4"/>
      <line x1="${padL}" y1="${sy(0.95)}" x2="${padL + plotW}" y2="${sy(0.95)}" stroke="#334155" stroke-dasharray="3 3"/>
      <text x="${padL + plotW - 4}" y="${sy(0.95) - 3}" text-anchor="end" fill="#64748b" font-size="8.5">p95</text>
      <text x="${padL - 6}" y="${sy(1) + 4}" text-anchor="end" fill="#94a3b8" font-size="9">1.0</text>
      <text x="${padL - 6}" y="${sy(0.5) + 4}" text-anchor="end" fill="#94a3b8" font-size="9">0.5</text>
      <text x="${padL - 6}" y="${sy(0) + 4}" text-anchor="end" fill="#94a3b8" font-size="9">0</text>
      <text x="${padL + plotW / 2}" y="${height - 10}" text-anchor="middle" fill="#94a3b8" font-size="10.5">Waiting Time (s)</text>
      ${paths}
      <g transform="translate(0, 12)">${legend}</g>
    </svg>
  `;
}

/**
 * 5-Axis Multi-Objective Radar Chart comparing normalized algorithm performance.
 */
export function renderRadarChartSVG(items, {
  title = 'Multi-Objective Radar (Outer = Better)',
  width = 460,
  height = 260,
} = {}) {
  if (!items.length) return '';
  const cx = width / 2 - 40, cy = height / 2 + 12, R = 86;
  const axes = [
    { label: 'Mean Wait', fn: (d) => d.avgWait, invert: true },
    { label: 'Tail p95', fn: (d) => d.p95Wait, invert: true },
    { label: 'Fairness J', fn: (d) => d.jainsIndex, invert: false },
    { label: 'No Starv.', fn: (d) => 100 - d.starvationRatio, invert: false },
    { label: 'VIP SLA', fn: (d) => d.vipAvgWait, invert: true },
  ];

  const norms = axes.map((ax) => {
    const vals = items.map(ax.fn);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    return (v) => {
      const r = max === min ? 1 : (v - min) / (max - min);
      return 0.18 + 0.82 * (ax.invert ? 1 - r : r);
    };
  });

  const rings = [0.25, 0.5, 0.75, 1]
    .map((f) => {
      const pts = axes.map((_, i) => {
        const ang = (i / axes.length) * Math.PI * 2 - Math.PI / 2;
        return `${(cx + Math.cos(ang) * R * f).toFixed(1)},${(cy + Math.sin(ang) * R * f).toFixed(1)}`;
      });
      return `<polygon points="${pts.join(' ')}" fill="none" stroke="#1e293b" stroke-width="1"/>`;
    })
    .join('');

  const spokes = axes
    .map((ax, i) => {
      const ang = (i / axes.length) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(ang) * R;
      const y = cy + Math.sin(ang) * R;
      const lx = cx + Math.cos(ang) * (R + 18);
      const ly = cy + Math.sin(ang) * (R + 16);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#263150"/>
        <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" fill="#cbd5e1" font-size="9.5" font-weight="600">${ax.label}</text>`;
    })
    .join('');

  const subset = items.filter((d) => ['fcfs', 'srtf', 'edf', 'ca_asrtf', 'ca_asrtf_auto'].includes(d.algoId));
  const polys = subset
    .map((d) => {
      const pts = axes.map((ax, i) => {
        const ang = (i / axes.length) * Math.PI * 2 - Math.PI / 2;
        const val = norms[i](ax.fn(d));
        return `${(cx + Math.cos(ang) * R * val).toFixed(1)},${(cy + Math.sin(ang) * R * val).toFixed(1)}`;
      });
      return `<polygon points="${pts.join(' ')}" fill="${d.color}" fill-opacity="${d.novel ? '0.20' : '0.07'}" stroke="${d.color}" stroke-width="${d.novel ? '2.4' : '1.4'}"/>`;
    })
    .join('');

  const legend = subset
    .map((d, i) => `<g transform="translate(${width - 135}, ${54 + i * 22})">
      <rect width="11" height="11" rx="2" fill="${d.color}"/>
      <text x="16" y="9.5" fill="${d.novel ? '#22c55e' : '#cbd5e1'}" font-size="10" font-weight="${d.novel ? '700' : '500'}">${d.name}</text>
    </g>`)
    .join('');

  return `
    <svg class="svg-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}">
      <text x="16" y="18" fill="#e6ecf7" font-size="12" font-weight="700">${title}</text>
      ${rings}${spokes}${polys}${legend}
    </svg>
  `;
}

/**
 * 2D Hyperparameter Sensitivity Heatmap (Aging λ vs Hysteresis δ_hyst).
 */
export function renderSensitivityHeatmapSVG(sweep, { width = 520, height = 250 } = {}) {
  if (!sweep || !sweep.grid?.length) return '';
  const { lambdas, deltas, grid } = sweep;
  const padL = 62, padR = 20, padT = 36, padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const cw = plotW / deltas.length;
  const ch = plotH / lambdas.length;

  const vals = grid.flat().map((c) => c.avgWait);
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);

  function heatColor(v) {
    const t = maxV === minV ? 0.5 : (v - minV) / (maxV - minV);
    // Low wait (good) = emerald green, high wait = warm amber/red
    const r = Math.round(34 + t * 205);
    const g = Math.round(197 - t * 129);
    const b = Math.round(94 - t * 26);
    return `rgb(${r},${g},${b})`;
  }

  let cells = '';
  grid.forEach((row, ri) => {
    row.forEach((c, ci) => {
      const x = padL + ci * cw;
      const y = padT + ri * ch;
      const isBest = c.avgWait === minV;
      cells += `
        <rect x="${x + 2}" y="${y + 2}" width="${cw - 4}" height="${ch - 4}" rx="5" fill="${heatColor(c.avgWait)}" fill-opacity="0.82" stroke="${isBest ? '#fff' : 'none'}" stroke-width="2"/>
        <text x="${x + cw / 2}" y="${y + ch / 2 - 2}" text-anchor="middle" fill="#080b12" font-size="10.5" font-weight="800">${c.avgWait}s</text>
        <text x="${x + cw / 2}" y="${y + ch / 2 + 10}" text-anchor="middle" fill="#080b12" font-size="8.5" opacity="0.8">J=${c.jainsIndex.toFixed(2)}</text>
      `;
    });
  });

  const xLabels = deltas.map((d, ci) => `<text x="${padL + ci * cw + cw / 2}" y="${padT + plotH + 16}" text-anchor="middle" fill="#cbd5e1" font-size="10">δ=${d}</text>`).join('');
  const yLabels = lambdas.map((l, ri) => `<text x="${padL - 8}" y="${padT + ri * ch + ch / 2 + 4}" text-anchor="end" fill="#cbd5e1" font-size="10">λ=${l}</text>`).join('');

  return `
    <svg class="svg-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Sensitivity Heatmap">
      <text x="${padL}" y="18" fill="#e6ecf7" font-size="12" font-weight="700">Sensitivity Heatmap: Aging λ vs Hysteresis δ (Mean Wait, Green = Best)</text>
      ${cells}${xLabels}${yLabels}
    </svg>
  `;
}

/**
 * Multi-Series Line Chart (used for Belady's Anomaly Detector: Faults vs RAM Frames).
 */
export function renderLineChartSVG(series, xLabels, {
  title = 'Page Faults vs Frame Count',
  yLabel = 'Faults',
  width = 560,
  height = 240,
} = {}) {
  if (!series.length || !xLabels.length) return '';
  const padL = 50, padR = 115, padT = 32, padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxY = Math.max(1, ...series.flatMap((s) => s.values)) * 1.1;

  const sx = (i) => padL + (i / Math.max(1, xLabels.length - 1)) * plotW;
  const sy = (v) => padT + plotH - (v / maxY) * plotH;

  const paths = series
    .map((s) => {
      const d = s.values.map((v, i) => `${i === 0 ? 'M' : 'L'} ${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join(' ');
      const dots = s.values.map((v, i) => `<circle cx="${sx(i).toFixed(1)}" cy="${sy(v).toFixed(1)}" r="3.2" fill="${s.color}"/>`).join('');
      return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2"/>${dots}`;
    })
    .join('');

  const xs = xLabels.map((lbl, i) => `<text x="${sx(i)}" y="${padT + plotH + 17}" text-anchor="middle" fill="#94a3b8" font-size="10">${lbl}</text>`).join('');
  const legend = series
    .map((s, i) => `<g transform="translate(${padL + plotW + 14}, ${padT + 14 + i * 22})">
      <line x1="0" y1="0" x2="14" y2="0" stroke="${s.color}" stroke-width="2.5"/>
      <text x="18" y="4" fill="#cbd5e1" font-size="10" font-weight="600">${s.name}</text>
    </g>`)
    .join('');

  return `
    <svg class="svg-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}">
      <text x="${padL}" y="18" fill="#e6ecf7" font-size="12" font-weight="700">${title}</text>
      <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="#080b12" stroke="#263150" rx="6"/>
      <text x="${padL - 8}" y="${sy(maxY / 1.1) + 4}" text-anchor="end" fill="#94a3b8" font-size="9">${Math.round(maxY / 1.1)}</text>
      <text x="${padL - 8}" y="${sy(0) + 4}" text-anchor="end" fill="#94a3b8" font-size="9">0</text>
      <text x="14" y="${padT + plotH / 2}" text-anchor="middle" fill="#94a3b8" font-size="10" transform="rotate(-90 14 ${padT + plotH / 2})">${yLabel}</text>
      ${paths}${xs}${legend}
    </svg>
  `;
}
