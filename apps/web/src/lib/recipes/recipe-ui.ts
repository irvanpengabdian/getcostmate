import {
  MARGIN_SAFE_MIN_PCT,
  MARGIN_WARN_MIN_PCT,
} from "@/lib/dashboard/margin-health";

/** Target biaya pangan (COGS) maksimal vs harga jual — untuk bar & badge. */
export const DEFAULT_TARGET_COGS_PCT = 35;

export type RecipeMarginBadge = "safe" | "warn" | "risk";

function num(v: string | null): number {
  if (v == null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function recipeHppPerPortion(
  totalHpp: string | null,
  yieldPortions: number,
): number {
  const hpp = num(totalHpp);
  const portions = yieldPortions > 0 ? yieldPortions : 1;
  return hpp / portions;
}

/** Persen COGS = HPP per porsi / harga jual × 100 */
export function recipeCogsPercent(
  sellingPrice: string | null,
  totalHpp: string | null,
  yieldPortions: number,
): number | null {
  const sell = num(sellingPrice);
  if (sell <= 0) return null;
  const hppPortion = recipeHppPerPortion(totalHpp, yieldPortions);
  return (hppPortion / sell) * 100;
}

/** Margin bruto vs harga jual (%) */
export function recipeGrossMarginPercent(
  sellingPrice: string | null,
  totalHpp: string | null,
  yieldPortions: number,
): number | null {
  const cogs = recipeCogsPercent(sellingPrice, totalHpp, yieldPortions);
  if (cogs == null) return null;
  return 100 - cogs;
}

export function recipeMarginBadge(
  sellingPrice: string | null,
  totalHpp: string | null,
  yieldPortions: number,
  targetCogsPct: number = DEFAULT_TARGET_COGS_PCT,
): RecipeMarginBadge {
  const sell = num(sellingPrice);
  const hppPortion = recipeHppPerPortion(totalHpp, yieldPortions);
  if (sell <= 0) return "warn";
  const marginPct = ((sell - hppPortion) / sell) * 100;
  const cogsPct = (hppPortion / sell) * 100;

  if (marginPct < 0 || hppPortion >= sell) return "risk";
  if (cogsPct > targetCogsPct) return "risk";
  if (marginPct < MARGIN_WARN_MIN_PCT) return "risk";
  if (marginPct < MARGIN_SAFE_MIN_PCT) return "warn";
  return "safe";
}

/** Lebar bar COGS vs target (0–100), wireframe: min(cogs/target, 1) × 100 */
export function recipeCogsBarWidthPct(
  sellingPrice: string | null,
  totalHpp: string | null,
  yieldPortions: number,
  targetCogsPct: number = DEFAULT_TARGET_COGS_PCT,
): number {
  const cogs = recipeCogsPercent(sellingPrice, totalHpp, yieldPortions);
  if (cogs == null || targetCogsPct <= 0) return 0;
  return Math.min((cogs / targetCogsPct) * 100, 100);
}

export function marginBadgeLabel(badge: RecipeMarginBadge): string {
  switch (badge) {
    case "safe":
      return "Margin aman";
    case "warn":
      return "Perhatian";
    case "risk":
      return "Resiko rugi";
    default:
      return "";
  }
}
