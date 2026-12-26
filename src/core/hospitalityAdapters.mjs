/**
 * CanteenOS v5.0 Enterprise Hospitality Adapters (Spec-Aligned Webhook Simulators)
 * Models Oracle OHIP / OPERA Cloud, Oracle MICROS Simphony POS, and SevenRooms payloads.
 */

export function normalizeHospitalityWebhook(provider, payload = {}) {
  const ts = new Date().toISOString();
  if (provider === 'opera-ohip') {
    return {
      provider: 'Oracle OHIP / OPERA Cloud',
      eventType: payload.eventType || 'RESERVATION_CHECK_IN',
      chairCode: payload.chairCode || 'CHAIR-A1',
      suiteNumber: payload.suiteNumber || 'PH-01',
      vipCode: payload.vipCode || 'VIP-1',
      receivedAt: ts,
      mode: 'simulator',
    };
  }
  if (provider === 'simphony') {
    return {
      provider: 'Oracle MICROS Simphony POS',
      eventType: payload.eventType || 'CHECK_FIRED',
      checkId: payload.checkId || `CHK-${Math.floor(1000 + Math.random() * 9000)}`,
      coverCount: payload.coverCount || 2,
      courseNumber: payload.courseNumber || 2,
      receivedAt: ts,
      mode: 'simulator',
    };
  }
  return {
    provider: 'SevenRooms',
    eventType: payload.eventType || 'BOOKING_SEATED',
    chairCode: payload.chairCode || 'CHAIR-A2',
    tags: payload.tags || ['Atelier', 'Anonymous-Parity'],
    dietaryNotes: payload.dietaryNotes || ['Severe Crustacean Allergy'],
    receivedAt: ts,
    mode: 'simulator',
  };
}
