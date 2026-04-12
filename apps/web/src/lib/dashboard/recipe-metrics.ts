import type { Recipe } from "@/db/schema";

export type RecipeWithMargin = Recipe & {
  marginPct: number;
  cogsPerPortion: number;
};

function num(v: string | null): number {
  if (v == null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** COGS % of selling price for display (0 if invalid). */
export function cogsPctOfRecipe(
  r: Pick<Recipe, "sellingPrice" | "totalHpp">,
): number {
  const sell = num(r.sellingPrice);
  const hpp = num(r.totalHpp);
  if (sell <= 0) return 0;
  return Math.round((hpp / sell) * 100);
}

export function enrichRecipe(r: Recipe): RecipeWithMargin | null {
  const selling = num(r.sellingPrice);
  const hpp = num(r.totalHpp);
  if (selling <= 0) return null;
  const marginPct = ((selling - hpp) / selling) * 100;
  const portions = Math.max(1, r.yieldPortions ?? 1);
  const cogsPerPortion = hpp / portions;
  return { ...r, marginPct, cogsPerPortion };
}

export function averageMarginPercent(recipes: Recipe[]): number | null {
  const enriched = recipes.map(enrichRecipe).filter(Boolean) as RecipeWithMargin[];
  if (enriched.length === 0) return null;
  const sum = enriched.reduce((s, r) => s + r.marginPct, 0);
  return sum / enriched.length;
}

export function lossMakingCount(recipes: Recipe[]): number {
  return recipes.filter((r) => {
    const selling = num(r.sellingPrice);
    const hpp = num(r.totalHpp);
    if (selling <= 0) return false;
    return hpp >= selling;
  }).length;
}

/** Rata-rata (HPP ÷ harga jual) × 100 per menu yang valid — proxy COGS % pendapatan. */
export function averageCogsPercentOfSelling(recipes: Recipe[]): number | null {
  const enriched = recipes.map(enrichRecipe).filter(Boolean) as RecipeWithMargin[];
  if (enriched.length === 0) return null;
  let sum = 0;
  for (const r of enriched) {
    const selling = num(r.sellingPrice);
    const hpp = num(r.totalHpp);
    if (selling <= 0) continue;
    sum += (hpp / selling) * 100;
  }
  return sum / enriched.length;
}
