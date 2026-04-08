import { and, asc, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import { ingredients, inventoryLogs, recipeItems, recipes } from "@/db/schema";

export type IngredientPriceAlert = {
  ingredientId: string;
  ingredientName: string;
  pctIncrease: number;
  previousPrice: number;
  currentPrice: number;
  affectedRecipeCount: number;
};

const MIN_PCT = 3;

function num(v: string | null): number {
  if (v == null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

async function recipeCountByIngredient(
  userId: string,
  ingredientIds: string[],
): Promise<Map<string, number>> {
  if (ingredientIds.length === 0) return new Map();
  const rows = await db
    .select({
      ingredientId: recipeItems.ingredientId,
      recipeId: recipeItems.recipeId,
    })
    .from(recipeItems)
    .innerJoin(recipes, eq(recipeItems.recipeId, recipes.id))
    .where(
      and(eq(recipes.userId, userId), inArray(recipeItems.ingredientId, ingredientIds)),
    );

  const map = new Map<string, Set<string>>();
  for (const r of rows) {
    let set = map.get(r.ingredientId);
    if (!set) {
      set = new Set();
      map.set(r.ingredientId, set);
    }
    set.add(r.recipeId);
  }
  const out = new Map<string, number>();
  for (const [id, set] of map) out.set(id, set.size);
  return out;
}

/**
 * Detects ingredients whose latest purchase price rose vs the previous purchase.
 * Used for the dashboard "Alert Harga" block and the margin card chip.
 */
export async function getIngredientPriceAlerts(
  userId: string,
): Promise<{
  alerts: IngredientPriceAlert[];
  /** Average % increase across alerting ingredients (for the small badge). */
  avgIncreasePct: number | null;
}> {
  const rows = await db
    .select({
      ingredientId: inventoryLogs.ingredientId,
      ingredientName: ingredients.name,
      priceAtPurchase: inventoryLogs.priceAtPurchase,
      purchasedAt: inventoryLogs.purchasedAt,
    })
    .from(inventoryLogs)
    .innerJoin(ingredients, eq(inventoryLogs.ingredientId, ingredients.id))
    .where(eq(inventoryLogs.userId, userId))
    .orderBy(asc(inventoryLogs.purchasedAt), asc(inventoryLogs.id));

  const byIngredient = new Map<
    string,
    { name: string; prices: { p: number; at: Date }[] }
  >();
  for (const r of rows) {
    let g = byIngredient.get(r.ingredientId);
    if (!g) {
      g = { name: r.ingredientName, prices: [] };
      byIngredient.set(r.ingredientId, g);
    }
    g.prices.push({ p: num(r.priceAtPurchase), at: r.purchasedAt });
  }

  const raw: Omit<IngredientPriceAlert, "affectedRecipeCount">[] = [];
  for (const [ingredientId, g] of byIngredient) {
    if (g.prices.length < 2) continue;
    const last = g.prices[g.prices.length - 1]!;
    const prev = g.prices[g.prices.length - 2]!;
    if (prev.p <= 0) continue;
    const pct = ((last.p - prev.p) / prev.p) * 100;
    if (pct < MIN_PCT) continue;
    raw.push({
      ingredientId,
      ingredientName: g.name,
      pctIncrease: pct,
      previousPrice: prev.p,
      currentPrice: last.p,
    });
  }

  raw.sort((a, b) => b.pctIncrease - a.pctIncrease);

  const counts = await recipeCountByIngredient(
    userId,
    raw.map((a) => a.ingredientId),
  );

  const alerts: IngredientPriceAlert[] = raw.map((a) => ({
    ...a,
    affectedRecipeCount: counts.get(a.ingredientId) ?? 0,
  }));

  const avgIncreasePct =
    alerts.length === 0
      ? null
      : alerts.reduce((s, a) => s + a.pctIncrease, 0) / alerts.length;

  return { alerts, avgIncreasePct };
}

/** Alerts whose ingredient appears in the given recipe (for detail banner & row highlight). */
export async function getIngredientPriceAlertsForRecipe(
  userId: string,
  recipeIngredientIds: string[],
): Promise<IngredientPriceAlert[]> {
  if (recipeIngredientIds.length === 0) return [];
  const { alerts } = await getIngredientPriceAlerts(userId);
  const set = new Set(recipeIngredientIds);
  return alerts.filter((a) => set.has(a.ingredientId));
}
