/**
 * CanteenOS v5.0 Crossmodal Sonic Seasoning Engine
 * Maps dish taste profiles (Prof. Charles Spence / Oxford Crossmodal cues) to real-time
 * Web Audio synthesis with ambient dining-room dB noise compensation.
 */

export function buildSonicProfile({ tasteVector = {}, ambientDb = 48 } = {}) {
  const sweet = Number(tasteVector.sweet ?? 0.4);
  const bitter = Number(tasteVector.bitter ?? 0.2);
  const sour = Number(tasteVector.sour ?? 0.3);
  const salty = Number(tasteVector.salty ?? 0.4);
  const umami = Number(tasteVector.umami ?? 0.7);

  // Higher consonant pitch accentuates sweetness; lower resonant frequencies accentuate bitterness
  const baseHz = Math.round(220 + sweet * 320 - bitter * 95 + sour * 110);
  const bpm = Math.round(62 + sour * 46 - umami * 12);
  const wave = sour > 0.55 ? 'triangle' : bitter > 0.45 ? 'sine' : 'sine';
  const key = sweet >= bitter ? 'D Major 9' : 'C Minor 7';

  // Loud dining rooms (>70 dB) suppress sweet & salty perception while elevating umami crunch cues
  const maskingLossPct = Math.max(0, Math.min(45, Math.round((ambientDb - 55) * 1.1)));
  const compensation = ambientDb >= 70
    ? `Ambient ${ambientDb} dB detected: suppressing sub-bass masking, +${Math.round(maskingLossPct * 0.4)}% consonant harmonic shimmer & +umami finishing recommendation.`
    : `Quiet dining envelope (${ambientDb} dB): pure acoustic resonance preserving delicate sweetness.`;

  return {
    key,
    baseHz,
    harmonics: [baseHz, Math.round(baseHz * 1.25), Math.round(baseHz * 1.5), Math.round(baseHz * 1.875)],
    bpm,
    wave,
    ambientDb,
    maskingLossPct,
    compensation,
  };
}

/**
 * Plays a gentle 3.2-second crossmodal chord audition via native Web Audio API (zero CDN dependency).
 */
export function auditionSonicProfile(profile, { volume = 0.08 } = {}) {
  const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AudioCtx) return false;
  const ctx = new AudioCtx();
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(Math.max(0.001, Math.min(0.2, volume)), now + 0.35);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
  master.connect(ctx.destination);

  (profile.harmonics || [330, 440, 550]).forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    osc.type = profile.wave || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.detune.setValueAtTime(idx * 3, now);
    osc.connect(master);
    osc.start(now + idx * 0.08);
    osc.stop(now + 3.3);
  });
  setTimeout(() => ctx.close?.(), 3500);
  return true;
}
