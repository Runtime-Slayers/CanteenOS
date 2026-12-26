/**
 * CanteenOS Security & Integrity Layer (VirusTotal-inspired Payload Verifier)
 * Validates uploaded workloads, JSON inputs, and API payloads locally using
 * SHA-256 digests, schema guardrails, and heuristic anomaly scoring.
 */

export async function sha256Hex(text) {
  if (globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(text);
    const hash = await globalThis.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback hash if SubtleCrypto is unavailable
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

/**
 * Scans a JSON/CSV payload string or URL for common security risks
 * before processing or exporting (prototype pollution, XSS tags, oversize).
 */
export async function scanPayloadSecurity(input, { kind = 'json' } = {}) {
  const raw = typeof input === 'string' ? input : JSON.stringify(input ?? '');
  const hash = await sha256Hex(raw);
  const findings = [];
  let riskScore = 0;

  if (raw.length > 512 * 1024) {
    findings.push({ severity: 'major', rule: 'SIZE_LIMIT', msg: 'Payload exceeds 512 KB recommended limit.' });
    riskScore += 35;
  }
  if (/__proto__|constructor\s*\[|prototype\./i.test(raw)) {
    findings.push({ severity: 'critical', rule: 'PROTOTYPE_POLLUTION', msg: 'Suspicious prototype-pollution key detected.' });
    riskScore += 60;
  }
  if (/<script|javascript:|onerror\s*=|onload\s*=/i.test(raw)) {
    findings.push({ severity: 'critical', rule: 'XSS_VECTOR', msg: 'Embedded script or inline event handler detected.' });
    riskScore += 65;
  }
  if (kind === 'url' && /^http:\/\//i.test(raw) && !/localhost|127\.0\.0\.1/i.test(raw)) {
    findings.push({ severity: 'minor', rule: 'INSECURE_TRANSPORT', msg: 'Non-HTTPS external endpoint detected.' });
    riskScore += 15;
  }
  if (/\b(sk_live_|pk_live_|hf_[A-Za-z0-9]{16,}|nvapi-[A-Za-z0-9_-]{16,})\b/.test(raw)) {
    findings.push({ severity: 'critical', rule: 'SECRET_EXPOSURE', msg: 'Potential hardcoded API key or live credential detected.' });
    riskScore += 80;
  }

  const verdict = riskScore >= 50 ? 'BLOCKED' : riskScore >= 15 ? 'WARNING' : 'CLEAN';
  return {
    verdict,
    riskScore: Math.min(100, riskScore),
    sha256: hash,
    bytes: raw.length,
    findings,
    vtNote: 'Local heuristic scan complete. Connect VirusTotal MCP for cloud reputation lookups on external URLs/hashes.',
  };
}
