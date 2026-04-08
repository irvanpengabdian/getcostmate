import type { Ingredient } from "@/db/schema";

export function stockValueTotal(
  rows: Pick<
    Ingredient,
    "currentStockInBaseUnit" | "currentPricePerBaseUnit"
  >[],
): number {
  return rows.reduce((sum, it) => {
    const s = Number(it.currentStockInBaseUnit);
    const p = Number(it.currentPricePerBaseUnit);
    if (!Number.isFinite(s) || !Number.isFinite(p)) return sum;
    return sum + s * p;
  }, 0);
}

export function ingredientsLatestActivity(
  rows: Pick<Ingredient, "updatedAt">[],
): Date | null {
  if (rows.length === 0) return null;
  let max = rows[0]!.updatedAt.getTime();
  for (let i = 1; i < rows.length; i++) {
    const t = rows[i]!.updatedAt.getTime();
    if (t > max) max = t;
  }
  return new Date(max);
}
