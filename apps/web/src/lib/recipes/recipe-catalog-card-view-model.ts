import type { Recipe } from "@/db/schema";

import {
  recipeCogsBarWidthPct,
  recipeCogsPercent,
  recipeHppPerPortion,
  recipeMarginBadge,
  type RecipeMarginBadge,
} from "@/lib/recipes/recipe-ui";

/**
 * Derived metrics for the recipe catalog card — keeps the UI layer free of
 * calculation rules (single responsibility).
 */
export type RecipeCatalogCardViewModel = {
  badge: RecipeMarginBadge;
  barWidthPct: number;
  cogsPct: number | null;
  hppPerPortion: number;
};

export function buildRecipeCatalogCardViewModel(
  recipe: Recipe,
): RecipeCatalogCardViewModel {
  return {
    badge: recipeMarginBadge(
      recipe.sellingPrice,
      recipe.totalHpp,
      recipe.yieldPortions,
    ),
    barWidthPct: recipeCogsBarWidthPct(
      recipe.sellingPrice,
      recipe.totalHpp,
      recipe.yieldPortions,
    ),
    cogsPct: recipeCogsPercent(
      recipe.sellingPrice,
      recipe.totalHpp,
      recipe.yieldPortions,
    ),
    hppPerPortion: recipeHppPerPortion(
      recipe.totalHpp,
      recipe.yieldPortions,
    ),
  };
}
