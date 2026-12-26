/**
 * CanteenOS v5.0 Bio-Safety Ring-0 Firewall
 * Enforces EU Regulation 1169/2011 mandatory 14 allergens with clinical severity separation
 * (Ring-0 Anaphylactic Allergy vs Ring-1 Intolerance), cross-contact taint propagation,
 * sanitization flush enforcement, and HACCP 5°C–60°C danger-zone watchdog.
 */

export const EU_14_ALLERGENS = [
  { id: 'gluten_cereals', label: 'Gluten Cereals', details: 'wheat, rye, barley, oats' },
  { id: 'crustaceans', label: 'Crustaceans', details: 'shrimp, lobster, crab (distinct from molluscs)' },
  { id: 'eggs', label: 'Eggs', details: 'egg proteins & albumin' },
  { id: 'fish', label: 'Fish', details: 'finfish & fish sauce' },
  { id: 'peanuts', label: 'Peanuts', details: 'groundnuts (distinct from tree nuts)' },
  { id: 'soybeans', label: 'Soybeans', details: 'soy, tofu, tamari, miso' },
  { id: 'milk', label: 'Milk', details: 'dairy proteins (distinct from lactose intolerance)' },
  { id: 'tree_nuts', label: 'Tree Nuts', details: 'almond, hazelnut, walnut, cashew, pecan, pistachio, macadamia, brazil' },
  { id: 'celery', label: 'Celery', details: 'celery stalk, celeriac, seed' },
  { id: 'mustard', label: 'Mustard', details: 'mustard seed, oil, paste' },
  { id: 'sesame', label: 'Sesame', details: 'sesame seed, tahini, oil' },
  { id: 'sulphites_gt_10ppm', label: 'Sulphites (>10 ppm)', details: 'wine reductions, dried fruit' },
  { id: 'lupin', label: 'Lupin', details: 'lupin flour & beans' },
  { id: 'molluscs', label: 'Molluscs', details: 'scallop, mussel, oyster, squid (distinct from crustaceans)' },
];

export const SUBSTITUTION_MAP = {
  milk: { sub: 'Oat Cream Emulsion / Cold-Pressed Cashew Velouté', ratio: '1:1', matchPct: 91, note: 'Preserves glossy emulsion viscosity without dairy casein.' },
  gluten_cereals: { sub: 'Buckwheat / Toasted Rice Flour Tuile', ratio: '1:0.9', matchPct: 88, note: 'Crisp snap with nutty toasted pyrazines.' },
  crustaceans: { sub: 'Roasted King Oyster + Kombu Dashi Glaze', ratio: '1:1', matchPct: 84, note: 'Replicates sweet-briny umami depth without crustacean tropomyosin.' },
  peanuts: { sub: 'Toasted Sunflower Seed / Pumpkin Seed Praline', ratio: '1:1', matchPct: 89, note: 'Safe crunch and roasted lipid richness.' },
  tree_nuts: { sub: 'Toasted Black Sesame / Chickpea Crunch', ratio: '1:1', matchPct: 85, note: 'Earthy lipid finish avoiding tree-nut allergens.' },
};

/**
 * Classifies a food temperature according to HACCP thermal danger-zone rules.
 */
export function classifyHaccpTemp(tempC) {
  const t = Number(tempC);
  if (t <= 5) return { zoneStatus: 'SAFE_COLD', safe: true, action: 'Compliant cold holding (≤5°C).' };
  if (t >= 75) return { zoneStatus: 'LETHAL_COOK', safe: true, action: 'Rapid thermal kill achieved (≥75°C).' };
  if (t >= 60) return { zoneStatus: 'SAFE_HOT', safe: true, action: 'Compliant hot holding (≥60°C).' };
  return {
    zoneStatus: 'DANGER_ZONE',
    safe: false,
    action: `HACCP VIOLATION (${t}°C inside 5°C–60°C danger zone): quarantine or re-thermalize immediately.`,
  };
}

/**
 * Evaluates EU-14 Ring-0 Bio-Safety and equipment cross-contact taint propagation.
 * @param {Array<string>} dishAllergens
 * @param {Array<{allergen: string, severity: 'anaphylactic'|'intolerance'}>} guestProfile
 * @param {Array<{resourceId: string, taintedBy: string[]}>} equipmentState
 */
export function auditAllergenSafety(dishAllergens = [], guestProfile = [], equipmentState = []) {
  const blocks = [];
  const warnings = [];
  const substitutions = [];
  const requiredFlushes = [];

  for (const pref of guestProfile) {
    const al = pref.allergen;
    const isAnaphylactic = pref.severity === 'anaphylactic';
    const present = dishAllergens.includes(al);

    if (present) {
      if (isAnaphylactic) {
        blocks.push({
          ring: 'RING-0',
          allergen: al,
          severity: 'ANAPHYLACTIC',
          msg: `HARD BLOCK: Dish contains EU-14 allergen "${al}" (Ring-0 anaphylactic constraint).`,
        });
      } else {
        warnings.push({
          ring: 'RING-1',
          allergen: al,
          severity: 'INTOLERANCE',
          msg: `SUBSTITUTION REQUIRED: Dish triggers intolerance "${al}".`,
        });
        if (SUBSTITUTION_MAP[al]) substitutions.push({ allergen: al, ...SUBSTITUTION_MAP[al] });
      }
    }

    // Check shared kitchen equipment cross-contact taint
    for (const eq of equipmentState) {
      if ((eq.taintedBy || []).includes(al)) {
        requiredFlushes.push({
          resourceId: eq.resourceId,
          allergen: al,
          flushSeconds: isAnaphylactic ? 180 : 60,
          protocol: isAnaphylactic
            ? `Full thermal sanitize + dedicated utensil swap before Ring-0 "${al}"-free prep`
            : `Standard rinse & wipe cycle for "${al}"`,
        });
      }
    }
  }

  return {
    verifiedSafe: blocks.length === 0,
    ringStatus: blocks.length > 0 ? 'RING-0 BLOCKED' : requiredFlushes.length > 0 ? 'FLUSH REQUIRED' : warnings.length > 0 ? 'RING-1 SUBSTITUTION' : 'RING-0 CLEAR',
    blocks,
    warnings,
    substitutions,
    requiredFlushes,
    allergenStandard: 'EU Regulation 1169/2011 (14 Mandatory Allergens)',
  };
}
