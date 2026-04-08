import Link from "next/link";
import type { CSSProperties } from "react";

import type { Recipe } from "@/db/schema";
import { formatIdr } from "@/lib/format/currency";
import {
  DEFAULT_TARGET_COGS_PCT,
  marginBadgeLabel,
  recipeCogsBarWidthPct,
  recipeCogsPercent,
  recipeHppPerPortion,
  recipeMarginBadge,
} from "@/lib/recipes/recipe-ui";

function heroPlaceholderStyle(id: string): CSSProperties {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const hue = h % 320;
  const hue2 = (h * 7) % 320;
  return {
    background: `linear-gradient(135deg, hsl(${hue} 42% 38%) 0%, hsl(${hue2} 48% 52%) 100%)`,
  };
}

export function RecipeCatalogCard({ recipe }: { recipe: Recipe }) {
  const badge = recipeMarginBadge(
    recipe.sellingPrice,
    recipe.totalHpp,
    recipe.yieldPortions,
  );
  const barW = recipeCogsBarWidthPct(
    recipe.sellingPrice,
    recipe.totalHpp,
    recipe.yieldPortions,
  );
  const cogsPct = recipeCogsPercent(
    recipe.sellingPrice,
    recipe.totalHpp,
    recipe.yieldPortions,
  );
  const hppPortion = recipeHppPerPortion(recipe.totalHpp, recipe.yieldPortions);

  const badgeClass =
    badge === "safe"
      ? "bg-[#9ff5c1]/90 text-[#167249] dark:bg-secondary-container/90 dark:text-on-secondary-container"
      : badge === "warn"
        ? "bg-amber-100/95 text-amber-900 dark:bg-amber-950/80 dark:text-amber-100"
        : "bg-[#ffdad6]/95 text-[#93000a] dark:bg-error-container/90 dark:text-on-error-container";

  const dotClass =
    badge === "safe"
      ? "bg-[#0a6c44]"
      : badge === "warn"
        ? "bg-amber-600"
        : "bg-destructive";

  const trackClass =
    badge === "risk"
      ? "bg-[#ffdad6] dark:bg-error-container/50"
      : "bg-[#83d8a6]/50 dark:bg-secondary-fixed-dim/30";

  const fillClass =
    badge === "risk" ? "bg-destructive" : "bg-[#0a6c44] dark:bg-secondary";

  return (
    <Link
      href={`/recipes/${recipe.id}`}
      className="group flex flex-col rounded-xl border border-[#c4c6cf]/15 bg-white p-5 shadow-[0_8px_24px_rgba(25,28,29,0.04)] transition-all hover:shadow-[0_12px_32px_rgba(25,28,29,0.08)] dark:border-border/40 dark:bg-card"
    >
      <div className="relative mb-4 aspect-[16/9] w-full overflow-hidden rounded-lg">
        {recipe.coverImageUrl?.trim() ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={recipe.coverImageUrl.trim()}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className="h-full w-full transition-transform duration-500 group-hover:scale-105"
            style={heroPlaceholderStyle(recipe.id)}
            aria-hidden
          />
        )}
        <div className="absolute right-3 top-3">
          <span
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm ${badgeClass}`}
          >
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`}
            />
            {marginBadgeLabel(badge)}
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col">
        <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
          {recipe.category?.trim() || "Tanpa kategori"}
        </p>
        <h3 className="mb-4 font-[family-name:var(--font-heading)] text-lg font-bold text-primary">
          {recipe.productName}
        </h3>
        <div className="mt-auto space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#74777f] dark:text-muted-foreground">
              HPP / porsi
            </span>
            <span className="font-[family-name:var(--font-heading)] font-bold text-foreground">
              {formatIdr(hppPortion)}
            </span>
          </div>
          <div
            className={`h-1.5 w-full overflow-hidden rounded-full ${trackClass}`}
          >
            <div
              className={`h-full rounded-full transition-all ${fillClass}`}
              style={{ width: `${barW}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-medium text-[#74777f] dark:text-muted-foreground">
            <span>
              COGS
              {cogsPct != null
                ? `: ${cogsPct.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`
                : " —"}
            </span>
            <span>Target: {DEFAULT_TARGET_COGS_PCT}%</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
