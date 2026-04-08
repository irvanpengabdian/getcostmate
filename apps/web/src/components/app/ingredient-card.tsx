"use client";

import { Coffee, Droplets, IceCream, Package, Wheat } from "lucide-react";
import Link from "next/link";

import type { Ingredient } from "@/db/schema";
import { formatIdr } from "@/lib/format/currency";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const iconBg = [
  "bg-[#d6e3ff] text-[#002045]",
  "bg-[#ffddba] text-[#321b00]",
  "bg-[#9ff5c1] text-[#0a6c44]",
] as const;

const icons = [Coffee, Droplets, Wheat, IceCream, Package];

function parseNum(v: string | null): number {
  if (v == null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function IngredientCard({
  ingredient,
  index,
  deleteAction,
}: {
  ingredient: Ingredient;
  index: number;
  deleteAction: () => Promise<void>;
}) {
  const stock = parseNum(ingredient.currentStockInBaseUnit);
  const price = parseNum(ingredient.currentPricePerBaseUnit);
  const lowStock = stock <= 0;
  const Icon = icons[index % icons.length];
  const bg = iconBg[index % iconBg.length];

  return (
    <div className="group rounded-xl bg-white p-6 shadow-[0_8px_24px_rgba(25,28,29,0.04)] transition-all duration-300 hover:shadow-[0_12px_32px_rgba(25,28,29,0.08)] dark:bg-card">
      <div className="mb-4 flex items-start justify-between">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${bg}`}
        >
          <Icon className="h-6 w-6" aria-hidden />
        </div>
        <span
          className={
            lowStock
              ? "rounded-full bg-red-100 px-3 py-1 text-[11px] font-bold uppercase tracking-tight text-red-900 dark:bg-red-950/40 dark:text-red-200"
              : "rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold uppercase tracking-tight text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
          }
        >
          {lowStock ? "Stok Rendah" : "Tersedia"}
        </span>
      </div>

      <h3 className="mb-1 font-[family-name:var(--font-heading)] text-lg font-bold text-foreground">
        {ingredient.name}
      </h3>
      {ingredient.description ? (
        <p className="mb-6 text-sm text-muted-foreground">{ingredient.description}</p>
      ) : (
        <div className="mb-6" />
      )}

      <div className="flex flex-col gap-3 border-t border-[#edeeef] pt-4 dark:border-border/60">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Stok Saat Ini</span>
          <span
            className={`font-[family-name:var(--font-heading)] font-bold ${
              lowStock ? "text-destructive" : "text-primary"
            }`}
          >
            {stock.toLocaleString("id-ID", { maximumFractionDigits: 2 })}{" "}
            {ingredient.baseUnit}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Harga per {ingredient.baseUnit}</span>
          <span className="font-[family-name:var(--font-heading)] font-bold text-primary">
            {formatIdr(price)}
          </span>
        </div>
      </div>

      {!lowStock ? (
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-secondary transition-all"
            style={{ width: `${Math.min(100, Math.max(8, stock * 5))}%` }}
          />
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Link
          href={`/ingredients/${ingredient.id}/inventory`}
          className={cn(
            "inline-flex h-7 items-center justify-center rounded-[min(var(--radius-md),12px)] border border-border bg-background px-2.5 text-[0.8rem] font-medium text-foreground transition-colors hover:bg-muted dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
          )}
        >
          Pembelian
        </Link>
        <form action={deleteAction}>
          <Button type="submit" variant="outline" size="sm" className="text-destructive">
            Hapus
          </Button>
        </form>
      </div>
    </div>
  );
}
