"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useMemo, useState } from "react";

import { addRecipeItemsBatchFormAction } from "@/app/(app)/recipes/[id]/actions";
import type { RecipeBatchAddState } from "@/app/(app)/recipes/[id]/actions";
import { SubmitButton } from "@/components/app/submit-button";
import { FieldError } from "@/components/ui/field-error";
import { formatIdr } from "@/lib/format/currency";

import { RecipeIngredientIcon } from "@/components/app/recipes/recipe-ingredient-icon";

type Ing = {
  id: string;
  name: string;
  baseUnit: string;
  currentPricePerBaseUnit: string;
  currentStockInBaseUnit: string;
};

function num(v: string): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function PilihBahanClient({
  recipeId,
  ingredients,
}: {
  recipeId: string;
  ingredients: Ing[];
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Set<string>>(() => new Set());

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return ingredients;
    return ingredients.filter((i) => i.name.toLowerCase().includes(s));
  }, [ingredients, q]);

  const [state, formAction] = useActionState(
    addRecipeItemsBatchFormAction,
    null as RecipeBatchAddState | null,
  );

  useEffect(() => {
    if (state?.ok) router.push(`/recipes/${recipeId}`);
  }, [state, router, recipeId]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <>
      <div className="relative mb-6">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full rounded-xl border-0 bg-[#e1e3e4] py-3.5 pl-12 pr-4 text-sm transition-colors placeholder:text-muted-foreground focus:bg-white focus:ring-2 focus:ring-primary/20 dark:bg-muted dark:focus:bg-background"
          placeholder="Cari bahan baku..."
          type="search"
          autoComplete="off"
        />
      </div>

      <div className="mb-2 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span className="rounded-full bg-[#1a365d] px-4 py-2 text-xs font-semibold text-white">
          Semua
        </span>
      </div>

      {state?.error ? <FieldError className="mb-4">{state.error}</FieldError> : null}

      <ul className="space-y-3 pb-28">
        {filtered.map((ing, idx) => {
          const on = selected.has(ing.id);
          const stock = num(ing.currentStockInBaseUnit);
          const price = num(ing.currentPricePerBaseUnit);
          const low = stock <= 0;
          return (
            <li key={ing.id}>
              <button
                type="button"
                onClick={() => toggle(ing.id)}
                className={`flex w-full items-center gap-4 rounded-xl p-4 text-left transition-colors ${
                  on
                    ? "bg-[#d6e3ff]/60 ring-2 ring-primary/30 dark:bg-primary/15"
                    : "bg-white shadow-[0_4px_16px_rgba(25,28,29,0.06)] dark:bg-card"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
                    on
                      ? "border-primary bg-primary text-white"
                      : "border-[#c4c6cf] bg-white dark:border-border"
                  }`}
                  aria-hidden
                >
                  {on ? "✓" : ""}
                </span>
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f3f4f5] dark:bg-muted">
                    <RecipeIngredientIcon index={idx} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-primary">{ing.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatIdr(price)} / {ing.baseUnit}
                      {low ? (
                        <span className="ml-2 font-medium text-destructive">
                          Stok habis
                        </span>
                      ) : (
                        <span className="ml-2">
                          · Stok {stock.toLocaleString("id-ID", { maximumFractionDigits: 4 })}{" "}
                          {ing.baseUnit}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#edeeef] bg-white/95 p-4 pb-8 backdrop-blur-md dark:border-border dark:bg-slate-950/95">
        <form action={formAction} className="mx-auto flex max-w-lg items-center gap-3">
          <input type="hidden" name="recipeId" value={recipeId} />
          <input
            type="hidden"
            name="ingredientIds"
            value={JSON.stringify([...selected])}
          />
          <p className="min-w-0 flex-1 text-sm text-muted-foreground">
            {selected.size} bahan dipilih
          </p>
          <SubmitButton
            pendingText="Menyimpan..."
            className="shrink-0 rounded-xl bg-gradient-to-br from-[#002045] to-[#1a365d] px-6 font-bold text-white"
          >
            Simpan
          </SubmitButton>
        </form>
        <p className="mx-auto mt-2 max-w-lg text-center text-[11px] text-muted-foreground">
          Bahan ditambahkan dengan qty 1 dan wastage 0 — ubah di detail resep.
        </p>
      </div>
    </>
  );
}
