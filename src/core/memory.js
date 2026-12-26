/**
 * CanteenOS Prep-Station Memory & Page Replacement Simulator
 * Models the finite ingredient staging counter (RAM frames) using
 * FIFO, LRU, LFU, Clock (Second-Chance), and Optimal (Belady's).
 */

import { round } from './metrics.js';

export const PAGE_ALGORITHMS = [
  { id: 'fifo', name: 'FIFO', desc: 'Evicts oldest loaded ingredient frame.' },
  { id: 'lru', name: 'LRU', desc: 'Evicts least recently used ingredient.' },
  { id: 'lfu', name: 'LFU', desc: 'Evicts least frequently used ingredient (FIFO tie-break).' },
  { id: 'clock', name: 'Clock', desc: 'Second-chance circular hand with reference bits.' },
  { id: 'optimal', name: 'Optimal', desc: 'Belady theoretical lower bound (looks ahead).' },
];

export function simulatePageReplacement(refs, frameCount = 4, algoId = 'lru') {
  const cap = Math.max(1, Math.min(10, Math.floor(frameCount)));
  const frames = [];
  const lastUsed = new Map();
  const freq = new Map();
  const loadedAt = new Map();
  const refBits = new Map();
  let clockHand = 0;

  let hits = 0;
  let faults = 0;
  const steps = [];

  for (let i = 0; i < refs.length; i++) {
    const page = refs[i];
    let hit = frames.includes(page);
    let evicted = null;

    if (hit) {
      hits++;
      lastUsed.set(page, i);
      freq.set(page, (freq.get(page) || 0) + 1);
      refBits.set(page, 1);
    } else {
      faults++;
      if (frames.length < cap) {
        frames.push(page);
      } else {
        let victimIdx = 0;
        if (algoId === 'fifo') {
          let oldest = Infinity;
          frames.forEach((f, idx) => {
            if (loadedAt.get(f) < oldest) {
              oldest = loadedAt.get(f);
              victimIdx = idx;
            }
          });
        } else if (algoId === 'lru') {
          let least = Infinity;
          frames.forEach((f, idx) => {
            if (lastUsed.get(f) < least) {
              least = lastUsed.get(f);
              victimIdx = idx;
            }
          });
        } else if (algoId === 'lfu') {
          let minF = Infinity;
          let oldest = Infinity;
          frames.forEach((f, idx) => {
            const fc = freq.get(f) || 0;
            const ld = loadedAt.get(f) || 0;
            if (fc < minF || (fc === minF && ld < oldest)) {
              minF = fc;
              oldest = ld;
              victimIdx = idx;
            }
          });
        } else if (algoId === 'clock') {
          let scanned = 0;
          while (scanned < cap * 2) {
            const cand = frames[clockHand % cap];
            if ((refBits.get(cand) || 0) === 0) {
              victimIdx = clockHand % cap;
              clockHand = (clockHand + 1) % cap;
              break;
            } else {
              refBits.set(cand, 0);
              clockHand = (clockHand + 1) % cap;
            }
            scanned++;
          }
        } else if (algoId === 'optimal') {
          let farthest = -1;
          frames.forEach((f, idx) => {
            const nextPos = refs.indexOf(f, i + 1);
            const dist = nextPos === -1 ? Infinity : nextPos;
            if (dist > farthest) {
              farthest = dist;
              victimIdx = idx;
            }
          });
        }
        evicted = frames[victimIdx];
        frames[victimIdx] = page;
      }
      loadedAt.set(page, i);
      lastUsed.set(page, i);
      freq.set(page, (freq.get(page) || 0) + 1);
      refBits.set(page, 1);
    }

    steps.push({
      step: i + 1,
      page,
      hit,
      evicted,
      frames: [...frames],
    });
  }

  const total = refs.length || 1;
  return {
    algoId,
    frameCount: cap,
    refs,
    hits,
    faults,
    hitRatePct: round((hits / total) * 100),
    faultRatePct: round((faults / total) * 100),
    steps,
  };
}

export function compareAllPageAlgorithms(refs, frameCount = 4) {
  return PAGE_ALGORITHMS.map((a) => simulatePageReplacement(refs, frameCount, a.id));
}
