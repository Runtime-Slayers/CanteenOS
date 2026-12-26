/**
 * CanteenOS v5.0 Computational Gastronomy & Molecular Flavor Network Engine
 * Curated offline dataset inspired by FlavorDB2 (volatile compound classes) and
 * Ahn et al. (2011) flavor-network pairing principles (Jaccard overlap + bridge ingredients).
 */

export const FLAVOR_DB = [
  { id: 'saffron', name: 'Kashmiri Saffron', station: 'Saucier', volatiles: ['safranal', 'terpene', 'ester', 'honey_aldehyde'], allergens: [], kcal: 3, protein: 0.1, carbs: 0.6, fat: 0.1, fiber: 0.04, sodium: 1 },
  { id: 'truffle', name: 'Black Périgord Truffle', station: 'Garde-Manger', volatiles: ['sulfur_volatile', 'earth_alcohol', 'aldehyde', 'umami_nucleotide'], allergens: [], kcal: 28, protein: 1.5, carbs: 2.0, fat: 0.5, fiber: 1.8, sodium: 10 },
  { id: 'smoked_butter', name: 'Smoked Cultured Butter', station: 'Saucier', volatiles: ['lactone', 'pyrazine', 'guaiacol_smoke', 'diacetyl'], allergens: ['milk'], kcal: 102, protein: 0.1, carbs: 0.0, fat: 11.5, fiber: 0, sodium: 90 },
  { id: 'yuzu', name: 'Kōchi Yuzu Zest', station: 'Garde-Manger', volatiles: ['terpene', 'limonene', 'ester', 'citrus_aldehyde'], allergens: [], kcal: 12, protein: 0.3, carbs: 2.8, fat: 0.1, fiber: 0.9, sodium: 2 },
  { id: 'scallop', name: 'Hokkaido Scallop', station: 'Poissonnier', volatiles: ['umami_nucleotide', 'marine_aldehyde', 'sweet_glycine', 'ester'], allergens: ['molluscs'], kcal: 95, protein: 17.5, carbs: 3.1, fat: 0.8, fiber: 0, sodium: 320 },
  { id: 'dashi', name: 'Kombu-Shiitake Dashi', station: 'Saucier', volatiles: ['umami_nucleotide', 'sulfur_volatile', 'earth_alcohol', 'pyrazine'], allergens: [], kcal: 18, protein: 1.4, carbs: 2.2, fat: 0.1, fiber: 0.2, sodium: 410 },
  { id: 'chanterelle', name: 'Wild Chanterelle', station: 'Rôtisseur', volatiles: ['lactone', 'apricot_ester', 'earth_alcohol', 'umami_nucleotide'], allergens: [], kcal: 38, protein: 1.5, carbs: 6.9, fat: 0.5, fiber: 3.8, sodium: 9 },
  { id: 'black_garlic', name: 'Aged Black Garlic', station: 'Saucier', volatiles: ['sulfur_volatile', 'pyrazine', 'balsamic_ester', 'umami_nucleotide'], allergens: [], kcal: 56, protein: 2.5, carbs: 11.4, fat: 0.2, fiber: 1.1, sodium: 18 },
  { id: 'buckwheat', name: 'Toasted Buckwheat', station: 'Pâtissier', volatiles: ['pyrazine', 'aldehyde', 'nutty_furaneol', 'earth_alcohol'], allergens: [], kcal: 155, protein: 5.7, carbs: 33.0, fat: 1.1, fiber: 4.5, sodium: 7 },
  { id: 'turbot', name: 'Wild Atlantic Turbot', station: 'Poissonnier', volatiles: ['marine_aldehyde', 'umami_nucleotide', 'lactone', 'sweet_glycine'], allergens: ['fish'], kcal: 145, protein: 24.0, carbs: 0.0, fat: 5.2, fiber: 0, sodium: 140 },
  { id: 'lobster', name: 'Brittany Blue Lobster', station: 'Poissonnier', volatiles: ['marine_aldehyde', 'pyrazine', 'umami_nucleotide', 'ester'], allergens: ['crustaceans'], kcal: 128, protein: 27.0, carbs: 0.5, fat: 1.2, fiber: 0, sodium: 480 },
  { id: 'wagyu', name: 'Miyazaki A5 Wagyu', station: 'Rôtisseur', volatiles: ['lactone', 'pyrazine', 'sulfur_volatile', 'umami_nucleotide'], allergens: [], kcal: 290, protein: 19.0, carbs: 0.0, fat: 24.0, fiber: 0, sodium: 65 },
  { id: 'cardamom', name: 'Green Malabar Cardamom', station: 'Pâtissier', volatiles: ['terpene', 'cineole', 'ester', 'citrus_aldehyde'], allergens: [], kcal: 6, protein: 0.2, carbs: 1.4, fat: 0.1, fiber: 0.5, sodium: 1 },
  { id: 'dark_cocoa', name: 'Single-Origin 72% Cocoa', station: 'Pâtissier', volatiles: ['pyrazine', 'lactone', 'balsamic_ester', 'nutty_furaneol'], allergens: [], kcal: 165, protein: 2.3, carbs: 13.0, fat: 12.2, fiber: 3.1, sodium: 6 },
  { id: 'king_oyster', name: 'King Oyster Mushroom', station: 'Rôtisseur', volatiles: ['umami_nucleotide', 'earth_alcohol', 'pyrazine', 'lactone'], allergens: [], kcal: 42, protein: 3.3, carbs: 6.1, fat: 0.4, fiber: 2.3, sodium: 14 },
  { id: 'miso', name: 'White Saikyo Miso', station: 'Saucier', volatiles: ['umami_nucleotide', 'pyrazine', 'ester', 'sweet_glycine'], allergens: ['soybeans'], kcal: 58, protein: 3.4, carbs: 8.1, fat: 1.5, fiber: 1.4, sodium: 520 },
  { id: 'sesame', name: 'Roasted Black Sesame', station: 'Pâtissier', volatiles: ['pyrazine', 'sulfur_volatile', 'nutty_furaneol', 'aldehyde'], allergens: ['sesame'], kcal: 88, protein: 2.7, carbs: 3.6, fat: 7.5, fiber: 1.8, sodium: 2 },
  { id: 'champagne', name: 'Blanc de Blancs Reduction', station: 'Saucier', volatiles: ['ester', 'citrus_aldehyde', 'honey_aldehyde', 'lactone'], allergens: ['sulphites_gt_10ppm'], kcal: 44, protein: 0.1, carbs: 2.2, fat: 0.0, fiber: 0, sodium: 5 },
  { id: 'pistachio', name: 'Bronte Green Pistachio', station: 'Pâtissier', volatiles: ['terpene', 'pyrazine', 'nutty_furaneol', 'aldehyde'], allergens: ['tree_nuts'], kcal: 159, protein: 5.8, carbs: 7.7, fat: 12.8, fiber: 3.0, sodium: 1 },
  { id: 'peanut_praline', name: 'Charred Peanut Praline', station: 'Pâtissier', volatiles: ['pyrazine', 'nutty_furaneol', 'sulfur_volatile', 'balsamic_ester'], allergens: ['peanuts'], kcal: 170, protein: 6.5, carbs: 8.4, fat: 13.5, fiber: 2.4, sodium: 4 },
];

export function jaccardOverlap(a, b) {
  const sa = new Set(a.volatiles || []);
  const sb = new Set(b.volatiles || []);
  const inter = [...sa].filter((x) => sb.has(x));
  const union = new Set([...sa, ...sb]);
  return {
    score: union.size ? Math.round((inter.length / union.size) * 1000) / 1000 : 0,
    shared: inter,
  };
}

/**
 * Evaluates molecular pairing across selected ingredient IDs and suggests an aromatic bridge ingredient.
 */
export function analyzeFlavorPairing(selectedIds = [], polarity = 0.75, excludedAllergens = []) {
  const exSet = new Set(excludedAllergens);
  const chosen = selectedIds
    .map((id) => FLAVOR_DB.find((x) => x.id === id))
    .filter(Boolean);

  if (chosen.length === 0) {
    return { averageJaccard: 0, pairs: [], bridge: null, sharedVolatiles: [], allergenTags: [] };
  }

  const pairs = [];
  const sharedAll = new Set();
  for (let i = 0; i < chosen.length; i++) {
    for (let j = i + 1; j < chosen.length; j++) {
      const ov = jaccardOverlap(chosen[i], chosen[j]);
      ov.shared.forEach((v) => sharedAll.add(v));
      pairs.push({
        a: chosen[i].name,
        b: chosen[j].name,
        aId: chosen[i].id,
        bId: chosen[j].id,
        jaccard: ov.score,
        shared: ov.shared,
      });
    }
  }

  const avgJ = pairs.length ? pairs.reduce((s, p) => s + p.jaccard, 0) / pairs.length : 1;

  // Suggest safe bridge ingredient tuned to polarity (1.0 = high overlap harmony, 0.0 = contrastive)
  const candidates = FLAVOR_DB.filter(
    (item) => !selectedIds.includes(item.id) && !item.allergens.some((al) => exSet.has(al))
  ).map((cand) => {
    const scores = chosen.map((c) => jaccardOverlap(cand, c).score);
    const meanOv = scores.reduce((a, b) => a + b, 0) / scores.length;
    const fitness = polarity >= 0.5 ? meanOv : 1 - meanOv;
    return { ...cand, overlapScore: Math.round(meanOv * 1000) / 1000, fitness };
  });
  candidates.sort((a, b) => b.fitness - a.fitness);

  const allergenTags = [...new Set(chosen.flatMap((c) => c.allergens))];
  return {
    averageJaccard: Math.round(avgJ * 1000) / 1000,
    mode: polarity >= 0.5 ? 'Convergent Harmony (High Overlap)' : 'Contrastive Discovery (Low Overlap)',
    pairs,
    sharedVolatiles: [...sharedAll],
    bridge: candidates[0] || null,
    allergenTags,
    chosen,
  };
}
