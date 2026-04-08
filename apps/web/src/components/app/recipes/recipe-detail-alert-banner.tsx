import { AlertTriangle } from "lucide-react";

import type { IngredientPriceAlert } from "@/lib/dashboard/ingredient-price-alerts";

export function RecipeDetailAlertBanner({
  alerts,
}: {
  alerts: IngredientPriceAlert[];
}) {
  if (alerts.length === 0) return null;

  const first = alerts[0]!;
  const rest = alerts.length - 1;
  const text =
    rest > 0
      ? `${first.ingredientName} naik ${first.pctIncrease.toFixed(0)}%, dan ${rest} bahan lain berdampak pada resep ini.`
      : `Harga ${first.ingredientName} naik ${first.pctIncrease.toFixed(0)}% — berdampak pada resep ini.`;

  return (
    <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#4f2e00]/20 bg-[#4f2e00] px-4 py-3 text-[#ffddba] shadow-sm dark:border-amber-950/40 dark:bg-amber-950/90 dark:text-amber-100">
      <AlertTriangle
        className="mt-0.5 h-5 w-5 shrink-0 text-[#f2bc82]"
        strokeWidth={2}
        aria-hidden
      />
      <p className="text-sm font-medium leading-snug">{text}</p>
    </div>
  );
}
