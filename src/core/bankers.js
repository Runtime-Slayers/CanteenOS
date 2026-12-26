/**
 * CanteenOS Concurrency, Deadlock Avoidance (Banker's Algorithm) & Wait-For-Graph Detector
 */

/**
 * Computes Available = Total - sum(Allocation) and Need = Max - Allocation.
 */
export function computeBankersMatrices(resources, processes) {
  const m = resources.length;
  const allocated = Array(m).fill(0);
  const need = processes.map((p) => {
    for (let j = 0; j < m; j++) allocated[j] += p.allocation[j];
    return p.max.map((mx, j) => Math.max(0, mx - p.allocation[j]));
  });
  const available = resources.map((r, j) => r.total - allocated[j]);
  return { available, allocated, need };
}

/**
 * Runs Banker's Safety Algorithm and returns step-by-step trace + safe sequence.
 */
export function checkSafety(resources, processes) {
  const m = resources.length;
  const n = processes.length;
  const { available, need } = computeBankersMatrices(resources, processes);

  if (available.some((v) => v < 0)) {
    return {
      safe: false,
      sequence: [],
      available,
      need,
      steps: [{ step: 0, message: 'Invalid state: total allocated exceeds system capacity.' }],
    };
  }

  const work = [...available];
  const finish = Array(n).fill(false);
  const sequence = [];
  const steps = [];

  let progress = true;
  let stepNum = 1;
  while (progress) {
    progress = false;
    for (let i = 0; i < n; i++) {
      if (finish[i]) continue;
      const canSatisfy = need[i].every((req, j) => req <= work[j]);
      if (canSatisfy) {
        const beforeWork = [...work];
        for (let j = 0; j < m; j++) work[j] += processes[i].allocation[j];
        finish[i] = true;
        sequence.push(processes[i].pid);
        steps.push({
          step: stepNum++,
          pid: processes[i].pid,
          label: processes[i].label,
          need: [...need[i]],
          workBefore: beforeWork,
          release: [...processes[i].allocation],
          workAfter: [...work],
        });
        progress = true;
      }
    }
  }

  const safe = finish.every(Boolean);
  return {
    safe,
    sequence,
    available,
    need,
    unfinished: processes.filter((_, i) => !finish[i]).map((p) => p.pid),
    steps,
  };
}

/**
 * Evaluates a dynamic Resource-Request(pid, requestVec) using Banker's Algorithm.
 */
export function evaluateResourceRequest(resources, processes, pid, requestVec) {
  const idx = processes.findIndex((p) => p.pid === pid);
  if (idx === -1) return { granted: false, reason: `Unknown process ${pid}` };
  const { available, need } = computeBankersMatrices(resources, processes);

  if (requestVec.some((v) => v < 0)) {
    return { granted: false, reason: 'Request vector contains negative values.' };
  }
  if (requestVec.some((v, j) => v > need[idx][j])) {
    return { granted: false, reason: `Error: ${pid} exceeded its declared Max claim (Need=${JSON.stringify(need[idx])}).` };
  }
  if (requestVec.some((v, j) => v > available[j])) {
    return { granted: false, reason: `Wait: Insufficient Available resources (Available=${JSON.stringify(available)}).` };
  }

  // Tentatively allocate
  const trial = processes.map((p, i) =>
    i === idx
      ? {
          ...p,
          allocation: p.allocation.map((a, j) => a + requestVec[j]),
        }
      : { ...p, allocation: [...p.allocation] }
  );

  const safety = checkSafety(resources, trial);
  if (safety.safe) {
    return {
      granted: true,
      reason: `SAFE state preserved. Sequence: <${safety.sequence.join(' → ')}>`,
      safety,
      updatedProcesses: trial,
    };
  }
  return {
    granted: false,
    reason: `DENIED (Unsafe State): Granting would risk deadlock among [${safety.unfinished.join(', ')}].`,
    safety,
  };
}

/**
 * Simple DFS cycle detector for a Wait-For Graph (adjacency list: { P1: ['P2'], ... }).
 */
export function detectDeadlockCycle(wfg) {
  const visited = new Set();
  const stack = new Set();
  const path = [];

  function dfs(node) {
    visited.add(node);
    stack.add(node);
    path.push(node);

    for (const nbr of wfg[node] || []) {
      if (!visited.has(nbr)) {
        const res = dfs(nbr);
        if (res) return res;
      } else if (stack.has(nbr)) {
        const start = path.indexOf(nbr);
        return [...path.slice(start), nbr];
      }
    }

    stack.delete(node);
    path.pop();
    return null;
  }

  for (const node of Object.keys(wfg)) {
    if (!visited.has(node)) {
      const cycle = dfs(node);
      if (cycle) return { deadlock: true, cycle };
    }
  }
  return { deadlock: false, cycle: [] };
}
