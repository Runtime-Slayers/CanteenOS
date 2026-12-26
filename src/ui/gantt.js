/**
 * True Slice-Level Multi-Core Gantt Chart Renderer
 * Fixes the v3 prototype bug where bars were drawn at [arrival, arrival+burst]
 * instead of actual preempted CPU execution slices + context-switch overhead blocks.
 */

import { STATION_NAMES } from '../core/constants.js';

const PID_PALETTE = [
  '#E5C17A', // Champagne Gold Leaf
  '#5ED6A5', // Sage Microherb
  '#C7B299', // Warm Truffle Taupe
  '#D8B4A0', // Rose Terracotta
  '#C99E4E', // Burnished Brass
  '#A8D8C2', // Soft Eucalyptus
  '#F0D8A8', // Pale Champagne
  '#B89E82', // Aged Bronze
];

function colorForPid(pid) {
  if (!pid) return '#94a3b8';
  const num = parseInt(String(pid).replace(/\D+/g, ''), 10) || 1;
  return PID_PALETTE[(num - 1) % PID_PALETTE.length];
}

export function renderGanttHTML(simResult, { title = '', maxScale = null } = {}) {
  const { timeline, config } = simResult;
  const cores = config.cores || 1;
  const maxT = maxScale || Math.max(...timeline.map((s) => s.end), 1);

  const ticks = [];
  const stepCount = 6;
  for (let i = 0; i <= stepCount; i++) {
    ticks.push(Math.round((maxT * i) / stepCount));
  }

  const rowsHtml = Array.from({ length: cores }, (_, coreId) => {
    const slices = timeline.filter((s) => s.core === coreId);
    const blocks = slices
      .map((s) => {
        const left = (s.start / maxT) * 100;
        const width = Math.max(((s.end - s.start) / maxT) * 100, 0.8);
        const dur = s.end - s.start;
        if (s.kind === 'cs') {
          return `<div class="gantt-slice cs" style="left:${left}%;width:${width}%" title="Context Switch [${s.start}s–${s.end}s, ${dur}s]">CS</div>`;
        }
        const bg = colorForPid(s.pid);
        const tip = `${s.jobId} (${s.pid} · ${s.itemName}${s.vip ? ' · VIP' : ''}) [${s.start}s–${s.end}s, ${dur}s]`;
        return `<div class="gantt-slice" style="left:${left}%;width:${width}%;background:${bg};" title="${tip}">${dur >= 4 ? s.jobId : ''}</div>`;
      })
      .join('');

    const coreLabel = `Core ${coreId}<br/><span style="font-weight:500;font-size:0.66rem;color:#64748b">${STATION_NAMES[coreId] || 'Station'}</span>`;
    return `<div class="gantt-core-row"><div class="gantt-core-label">${coreLabel}</div><div class="gantt-track">${blocks}</div></div>`;
  }).join('');

  return `
    <div style="margin-bottom:12px;">
      ${title ? `<div style="font-size:0.78rem;font-weight:700;color:#e6ecf7;margin-bottom:6px;">${title} <span style="color:#64748b;font-weight:500;">(Makespan: ${maxT}s, CS: ${simResult.metrics.contextSwitches})</span></div>` : ''}
      <div class="gantt-container">${rowsHtml}</div>
      <div class="gantt-axis">${ticks.map((t) => `<span>${t}s</span>`).join('')}</div>
    </div>
  `;
}
