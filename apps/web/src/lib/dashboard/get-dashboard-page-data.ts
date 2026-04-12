import { eq } from "drizzle-orm";

import { db } from "@/db";
import { ingredients, recipes } from "@/db/schema";
import { ingredientsLatestActivity, stockValueTotal } from "@/lib/dashboard/dashboard-metrics";
import { getIngredientPriceAlerts, type IngredientPriceAlert } from "@/lib/dashboard/ingredient-price-alerts";
import { businessHealthSummary } from "@/lib/dashboard/margin-health";
import {
  averageCogsPercentOfSelling,
  averageMarginPercent,
  enrichRecipe,
  lossMakingCount,
  type RecipeWithMargin,
} from "@/lib/dashboard/recipe-metrics";

export type DashboardHealthSummary = ReturnType<typeof businessHealthSummary>;

export type DashboardPageData = {
  stockValue: number;
  stockActivityAt: Date | null;
  priceAlerts: IngredientPriceAlert[];
  avgIncreasePct: number | null;
  avgMargin: number | null;
  avgCogsPct: number | null;
  losses: number;
  menuCount: number;
  health: DashboardHealthSummary;
  topProfitable: RecipeWithMargin[];
  topHighCost: RecipeWithMargin[];
};

/**
 * Loads and aggregates all dashboard metrics for a user.
 * Drizzle queries live here; pure transforms stay in sibling modules.
 */
export async function getDashboardPageData(userId: string): Promise<DashboardPageData> {
  const [ingredientRows, recipeRows, priceAlertData] = await Promise.all([
    db.query.ingredients.findMany({
      where: eq(ingredients.userId, userId),
    }),
    db.query.recipes.findMany({
      where: eq(recipes.userId, userId),
    }),
    getIngredientPriceAlerts(userId),
  ]);

  const stockValue = stockValueTotal(ingredientRows);
  const stockActivityAt = ingredientsLatestActivity(ingredientRows);
  const { alerts: priceAlerts, avgIncreasePct } = priceAlertData;

  const avgMargin = averageMarginPercent(recipeRows);
  const avgCogsPct = averageCogsPercentOfSelling(recipeRows);
  const losses = lossMakingCount(recipeRows);
  const menuCount = recipeRows.length;
  const health = businessHealthSummary({
    avgMargin,
    lossCount: losses,
    menuCount,
  });

  const enriched = recipeRows
    .map(enrichRecipe)
    .filter(Boolean) as RecipeWithMargin[];

  const topProfitable = [...enriched]
    .sort((a, b) => b.marginPct - a.marginPct)
    .slice(0, 5);

  const topHighCost = [...enriched]
    .sort((a, b) => a.marginPct - b.marginPct)
    .slice(0, 5);

  return {
    stockValue,
    stockActivityAt,
    priceAlerts,
    avgIncreasePct,
    avgMargin,
    avgCogsPct,
    losses,
    menuCount,
    health,
    topProfitable,
    topHighCost,
  };
}
