import { TrendingUp } from "lucide-react";

import { formatIdr } from "@/lib/format/currency";
import {
  marginBadgeLabel,
  recipeGrossMarginPercent,
  recipeMarginBadge,
} from "@/lib/recipes/recipe-ui";

function num(v: string | null): number {
  if (v == null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function RecipeDetailBento({
  sellingPrice,
  totalHpp,
  yieldPortions,
  hasPriceAlerts,
}: {
  sellingPrice: string | null;
  totalHpp: string | null;
  yieldPortions: number;
  hasPriceAlerts: boolean;
}) {
  const sell = num(sellingPrice);
  const total = num(totalHpp);
  const portions = yieldPortions > 0 ? yieldPortions : 1;
  const hppPerPortion = total / portions;
  const gross = recipeGrossMarginPercent(sellingPrice, totalHpp, yieldPortions);
  const marginNet = sell - hppPerPortion;
  const badge = recipeMarginBadge(sellingPrice, totalHpp, yieldPortions);
  const statusClass =
    badge === "safe"
      ? "bg-[#9ff5c1]/90 text-[#167249]"
      : badge === "warn"
        ? "bg-amber-100 text-amber-950 dark:bg-amber-900/80 dark:text-amber-50"
        : "bg-[#ffdad6] text-[#93000a] dark:bg-error-container/90";

  return (
    <section className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
      <div className="rounded-xl bg-white p-6 shadow-[0_8px_24px_rgba(25,28,29,0.04)] dark:bg-card md:col-span-2">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Ringkasan HPP
          </h3>
          {hasPriceAlerts ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#ffdad6] px-3 py-1 text-[10px] font-bold uppercase tracking-tight text-[#93000a] animate-pulse dark:bg-error-container/80 dark:text-on-error-container">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden />
              Price increase
            </span>
          ) : null}
        </div>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-1 text-sm font-medium text-muted-foreground">
              HPP per porsi
            </p>
            <p className="font-[family-name:var(--font-heading)] text-4xl font-extrabold tracking-tighter text-primary md:text-5xl">
              {formatIdr(hppPerPortion)}
            </p>
          </div>
          {gross != null ? (
            <div className="flex items-center gap-2 rounded-lg bg-[#9ff5c1]/35 px-4 py-2 dark:bg-secondary-container/40">
              <TrendingUp
                className="h-5 w-5 text-[#167249] dark:text-emerald-200"
                strokeWidth={2}
                aria-hidden
              />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#167249]/80 dark:text-emerald-200/90">
                  Gross profit
                </p>
                <p className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#0a6c44] dark:text-emerald-100">
                  {gross.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%
                </p>
              </div>
            </div>
          ) : null}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#edeeef] pt-4 dark:border-border">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Status
            </span>
            <span
              className={`mt-1 w-fit rounded-full px-3 py-0.5 text-xs font-bold ${statusClass}`}
            >
              {marginBadgeLabel(badge)}
            </span>
          </div>
        </div>
      </div>
      <div className="flex flex-col justify-between rounded-xl bg-gradient-to-br from-[#002045] to-[#1a365d] p-6 text-white">
        <div>
          <h3 className="mb-4 text-[10px] font-bold uppercase tracking-widest text-[#86a0cd]">
            Selling strategy
          </h3>
          <p className="text-xs text-[#86a0cd]">Selling price</p>
          <p className="font-[family-name:var(--font-heading)] text-2xl font-bold">
            {formatIdr(sell)}
          </p>
        </div>
        <div className="mt-4 border-t border-white/10 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#86a0cd]">Margin net / porsi</span>
            <span className="font-[family-name:var(--font-heading)] text-lg font-bold">
              {formatIdr(marginNet)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
