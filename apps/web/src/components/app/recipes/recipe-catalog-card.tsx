import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";

import type { Recipe } from "@/db/schema";
import { formatIdr } from "@/lib/format/currency";
import { buildRecipeCatalogCardViewModel } from "@/lib/recipes/recipe-catalog-card-view-model";
import {
  DEFAULT_TARGET_COGS_PCT,
  marginBadgeLabel,
  type RecipeMarginBadge,
} from "@/lib/recipes/recipe-ui";

import { cn } from "@/lib/utils";

/** Digital Architect — ambient depth, no 1px card border */
const CARD_SHADOW =
  "shadow-[0_8px_24px_rgba(25,28,29,0.06)] hover:shadow-[0_12px_28px_rgba(25,28,29,0.09)]";

export type RecipeCatalogCardProps = {
  recipe: Recipe;
};

function CatalogPlaceholder() {
  return (
    <div
      className="flex h-full w-full items-center justify-center bg-[#eceef0] dark:bg-muted/40"
      aria-hidden
    >
      <UtensilsCrossed
        className="size-[clamp(2.5rem,12vw,3.25rem)] text-[#002045] opacity-[0.18] dark:text-foreground dark:opacity-20"
        strokeWidth={1.25}
      />
    </div>
  );
}

function chipStyles(badge: RecipeMarginBadge) {
  switch (badge) {
    case "safe":
      return {
        wrap: "bg-[#9ff5c1] text-[#054d31] dark:bg-emerald-950/55 dark:text-emerald-100",
        dot: "bg-[#0a6c44]",
      };
    case "warn":
      return {
        wrap: "bg-amber-100 text-amber-950 dark:bg-amber-950/50 dark:text-amber-50",
        dot: "bg-amber-600",
      };
    case "risk":
      return {
        wrap: "bg-[#ffdad6] text-[#5c0d12] dark:bg-[#93000a]/25 dark:text-[#ffb4ab]",
        dot: "bg-[#ba1a1a]",
      };
    default:
      return { wrap: "bg-muted text-foreground", dot: "bg-muted-foreground" };
  }
}

function barStyles(badge: RecipeMarginBadge) {
  switch (badge) {
    case "safe":
      return {
        track: "bg-[#0a6c44]/14 dark:bg-[#0a6c44]/20",
        fill: "bg-[#0a6c44]",
      };
    case "warn":
      return {
        track: "bg-amber-500/18 dark:bg-amber-500/25",
        fill: "bg-amber-600 dark:bg-amber-500",
      };
    case "risk":
      return {
        track: "bg-[#ba1a1a]/14 dark:bg-[#ba1a1a]/22",
        fill: "bg-[#ba1a1a]",
      };
    default:
      return { track: "bg-muted", fill: "bg-foreground/30" };
  }
}

export function RecipeCatalogCard({ recipe }: RecipeCatalogCardProps) {
  const vm = buildRecipeCatalogCardViewModel(recipe);
  const chip = chipStyles(vm.badge);
  const bar = barStyles(vm.badge);
  const cover = recipe.coverImageUrl?.trim();

  return (
    <Link
      href={`/recipes/${recipe.id}`}
      className={cn(
        "group flex min-w-0 flex-col rounded-xl bg-white p-4 transition-shadow duration-300 sm:p-5 dark:bg-card",
        CARD_SHADOW,
      )}
    >
      <div className="relative mb-4 aspect-[16/9] w-full min-h-[7.5rem] overflow-hidden rounded-[12px] sm:min-h-0">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <CatalogPlaceholder />
        )}
        <div className="absolute right-2.5 top-2.5 sm:right-3 sm:top-3">
          <span
            className={cn(
              "flex items-center gap-1.5 rounded-[12px] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide shadow-[0_4px_12px_rgba(25,28,29,0.08)] sm:px-3 sm:text-[11px] sm:tracking-wider",
              chip.wrap,
            )}
          >
            <span
              className={cn("size-1.5 shrink-0 rounded-full sm:h-1.5 sm:w-1.5", chip.dot)}
              aria-hidden
            />
            {marginBadgeLabel(vm.badge)}
          </span>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground sm:text-[11px]">
          {recipe.category?.trim() || "Tanpa kategori"}
        </p>
        <h3 className="mb-4 line-clamp-2 font-[var(--font-heading)] text-base font-bold leading-snug text-primary sm:text-lg">
          {recipe.productName}
        </h3>

        <div className="mt-auto space-y-3 sm:space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
            <span className="text-xs font-medium text-muted-foreground">
              HPP / porsi
            </span>
            <span className="font-[var(--font-heading)] text-2xl font-extrabold tabular-nums tracking-tight text-[#002045] sm:text-3xl dark:text-foreground">
              {formatIdr(vm.hppPerPortion)}
            </span>
          </div>

          <div
            className={cn(
              "h-2 w-full overflow-hidden rounded-full sm:h-1.5",
              bar.track,
            )}
            role="presentation"
          >
            <div
              className={cn("h-full rounded-full transition-all", bar.fill)}
              style={{ width: `${vm.barWidthPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground sm:text-xs sm:normal-case sm:tracking-normal">
                COGS vs harga jual
              </span>
              <span className="font-[var(--font-heading)] text-xl font-extrabold tabular-nums tracking-tight text-[#002045] sm:text-2xl dark:text-foreground">
                {vm.cogsPct != null
                  ? `${vm.cogsPct.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`
                  : "—"}
              </span>
            </div>
            <span className="text-[10px] font-medium text-muted-foreground sm:text-xs">
              Target{" "}
              <span className="font-[var(--font-heading)] font-extrabold tabular-nums text-foreground/80">
                {DEFAULT_TARGET_COGS_PCT}%
              </span>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
