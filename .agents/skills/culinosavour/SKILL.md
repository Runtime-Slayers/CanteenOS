---
name: culinosavour
description: Portable copy of Agensi skill "Pantry-to-Recipe Chef & Macro Nutritionist" (culinosavor) for CanteenOS v5.0 Reserved-Chair Bespoke Atelier.
source: https://agensi.io/skills/pantry-to-recipe-chef-macro-nutritionist
---

# CulinoSavor — AI Culinary Nutritionist & Pantry-to-Recipe Contract

Rules enforced by `src/core/culinosavourBridge.mjs` in deterministic fallback mode:
1. **High Pantry Utilization (85–100%)**: Prioritize live pantry/brigade ingredients before optional extras.
2. **Strict EU-14 Allergen & Dietary Enforcement**: Never include Ring-0 anaphylactic allergens; provide Ring-1 food-science substitutions for intolerances.
3. **Structured Output**: Dish title, tasting narrative, ingredients used vs optional, timed Escoffier steps (`timer_seconds` + `chef_tip`), per-serving macros (`calories_kcal`, `protein_g`, `carbs_g`, `fats_g`, `fiber_g`, `sodium_mg`), molecular pairing report, EU-14 safety certificate, sonic seasoning profile, and sommelier + zero-proof pairings.
