"use client";

import {
  Beef,
  Coffee,
  Droplets,
  Leaf,
  Milk,
  Package,
  Wheat,
} from "lucide-react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { IngredientCardActions } from "@/components/app/ingredient-card-actions";
import type { Ingredient } from "@/db/schema";
import {
  inferIngredientCategory,
  ingredientCardDescription,
  isLowStock,
} from "@/lib/ingredients/ingredient-display";
import { formatIdr } from "@/lib/format/currency";

import { cn } from "@/lib/utils";

/** Spec: 0 8px 24px rgba(25, 28, 29, 0.06) — depth without lines */
const CARD_SHADOW =
  "shadow-[0_8px_24px_rgba(25,28,29,0.06)] hover:shadow-[0_12px_28px_rgba(25,28,29,0.08)]";

function parseNum(v: string | null): number {
  if (v == null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

const CATEGORY_ICON: Record<
  ReturnType<typeof inferIngredientCategory>,
  LucideIcon
> = {
  Protein: Beef,
  Dairy: Milk,
  "Dry goods": Wheat,
  Produce: Leaf,
  Beverage: Coffee,
  "Oil & seasoning": Droplets,
  Other: Package,
};

export type IngredientCardProps = {
  ingredient: Ingredient;
  index: number;
  deleteAction: () => Promise<void>;
};

export function IngredientCard({
  ingredient,
  index,
  deleteAction,
}: IngredientCardProps) {
  const stock = parseNum(ingredient.currentStockInBaseUnit);
  const price = parseNum(ingredient.currentPricePerBaseUnit);
  const low = isLowStock(stock);
  const category = inferIngredientCategory(ingredient);
  const desc = ingredientCardDescription(ingredient.description);
  const Icon = CATEGORY_ICON[category] ?? Package;
  const iconTint =
    index % 3 === 0
      ? "bg-[#d6e3ff] text-[#002045]"
      : index % 3 === 1
        ? "bg-[#eceef0] text-[#43474e]"
        : "bg-[#e8f5ee] text-[#0a6c44]";

  return (
    <article
      className={cn(
        "group flex flex-col rounded-xl bg-white p-6 transition-shadow duration-300 dark:bg-card",
        CARD_SHADOW,
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-xl",
            iconTint,
          )}
        >
          <Icon className="size-6" strokeWidth={1.75} aria-hidden />
        </div>
        <div className="flex min-w-0 flex-1 flex-wrap justify-end gap-2">
          <span className="rounded-lg bg-[#eceef0] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#43474e] dark:bg-muted dark:text-muted-foreground">
            {category}
          </span>
          <span
            className={cn(
              "rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide",
              low
                ? "bg-[#ffdad6] text-[#93000a] dark:bg-[#ffdad6]/25 dark:text-[#ffb4ab]"
                : "bg-[#9ff5c1] text-[#17724a] dark:bg-emerald-950/50 dark:text-emerald-200",
            )}
          >
            {low ? "Stok kritis" : "Stok sehat"}
          </span>
        </div>
      </div>

      <h3 className="mb-1 font-[var(--font-heading)] text-lg font-bold tracking-tight text-foreground">
        {ingredient.name}
      </h3>
      {desc ? (
        <p className="mb-5 text-sm leading-snug text-muted-foreground">{desc}</p>
      ) : (
        <div className="mb-5" />
      )}

      <div className="mb-5 space-y-4 rounded-xl bg-[#f2f4f6]/90 p-4 dark:bg-muted/25">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <span className="text-xs font-medium text-muted-foreground">
            Stok saat ini
          </span>
          <span
            className={cn(
              "font-[var(--font-heading)] text-2xl font-extrabold tabular-nums tracking-tight sm:text-right",
              low ? "text-[#93000a]" : "text-[#002045] dark:text-foreground",
            )}
          >
            {stock.toLocaleString("id-ID", { maximumFractionDigits: 2 })}{" "}
            <span className="text-lg font-extrabold">{ingredient.baseUnit}</span>
          </span>
        </div>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <span className="text-xs font-medium text-muted-foreground">
            Harga per {ingredient.baseUnit}
          </span>
          <span className="font-[var(--font-heading)] text-2xl font-extrabold tabular-nums tracking-tight text-[#002045] dark:text-foreground sm:text-right">
            {formatIdr(price)}
          </span>
        </div>
      </div>

      {!low ? (
        <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-[#eceef0] dark:bg-muted">
          <div
            className="h-full rounded-full bg-[#0a6c44]/85 transition-all dark:bg-emerald-500/80"
            style={{ width: `${Math.min(100, Math.max(10, stock * 4))}%` }}
            aria-hidden
          />
        </div>
      ) : null}

      <div className="mt-auto flex items-stretch gap-3 pt-1">
        <Link
          href={`/ingredients/${ingredient.id}/inventory`}
          className="inline-flex min-h-10 flex-1 items-center justify-center rounded-xl bg-gradient-to-br from-[#1a365d] to-[#002045] px-4 font-[var(--font-heading)] text-sm font-bold text-white shadow-[0_12px_24px_rgba(0,32,69,0.18)] transition-[transform,opacity] active:scale-[0.98] hover:opacity-95"
        >
          Pembelian
        </Link>
        <IngredientCardActions
          ingredientName={ingredient.name}
          deleteAction={deleteAction}
        />
      </div>
    </article>
  );
}
