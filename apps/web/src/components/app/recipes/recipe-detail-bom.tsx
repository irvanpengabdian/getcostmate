import { Pencil } from "lucide-react";
import Link from "next/link";

import { SubmitButton } from "@/components/app/submit-button";
import { formatIdr } from "@/lib/format/currency";
import type { IngredientPriceAlert } from "@/lib/dashboard/ingredient-price-alerts";
import { lineItemHpp } from "@/lib/recipes/hpp";

import { RecipeIngredientIcon } from "./recipe-ingredient-icon";

import { removeRecipeItem, updateRecipeItem } from "@/app/(app)/recipes/[id]/actions";

const label =
  "ml-1 text-xs font-bold uppercase tracking-wider text-[#74777f] dark:text-muted-foreground";
const input =
  "h-11 w-full rounded-xl border-0 bg-[#e1e3e4] px-3 text-sm font-medium text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:bg-white focus:ring-2 focus:ring-primary/20 dark:bg-muted dark:focus:bg-background";

function num(v: string | null): number {
  if (v == null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export type RecipeBomItem = {
  id: string;
  ingredientId: string;
  quantityUsed: string;
  wastageFactor: string;
  ingredient: {
    name: string;
    baseUnit: string;
    currentPricePerBaseUnit: string | null;
  };
};

export function RecipeDetailBom({
  recipeId,
  items,
  alerts,
}: {
  recipeId: string;
  items: RecipeBomItem[];
  alerts: IngredientPriceAlert[];
}) {
  const alertMap = new Map(alerts.map((a) => [a.ingredientId, a]));

  return (
    <section className="mb-8 rounded-xl bg-[#f3f4f5] p-4 dark:bg-muted/40 md:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-primary">
          Breakdown bahan baku
        </h3>
        <Link
          href={`/recipes/${recipeId}/pilih-bahan`}
          className="inline-flex items-center gap-2 text-sm font-bold text-primary"
        >
          <Pencil className="h-4 w-4" aria-hidden />
          Kelola bahan
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl bg-white p-6 text-center dark:bg-card">
          <p className="text-sm text-muted-foreground">
            Belum ada bahan. Tambahkan dari halaman pilih bahan.
          </p>
          <Link
            href={`/recipes/${recipeId}/pilih-bahan`}
            className="mt-3 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Pilih bahan baku
          </Link>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-xl bg-white dark:bg-card md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#edeeef] dark:bg-muted/60">
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-[#74777f]">
                    Bahan
                  </th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-[#74777f]">
                    Kuantitas
                  </th>
                  <th className="px-4 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-[#74777f]">
                    Biaya satuan
                  </th>
                  <th className="px-4 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-[#74777f]">
                    Subtotal
                  </th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-[#74777f]">
                    Ubah
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edeeef] dark:divide-border">
                {items.map((row, idx) => {
                  const p = num(row.ingredient.currentPricePerBaseUnit);
                  const q = num(row.quantityUsed);
                  const w = num(row.wastageFactor);
                  const line = lineItemHpp(q, p, w);
                  const alert = alertMap.get(row.ingredientId);
                  return (
                    <tr
                      key={row.id}
                      className={
                        alert
                          ? "bg-amber-50/80 dark:bg-amber-950/25"
                          : "hover:bg-[#f8f9fa] dark:hover:bg-muted/30"
                      }
                    >
                      <td className="px-4 py-4 align-top">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e7e8e9] dark:bg-muted">
                            <RecipeIngredientIcon index={idx} />
                          </div>
                          <div>
                            <p className="font-semibold">{row.ingredient.name}</p>
                            {alert ? (
                              <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-destructive">
                                <span aria-hidden>↑</span>
                                +{alert.pctIncrease.toFixed(0)}% naik
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 align-top text-muted-foreground">
                        {q.toLocaleString("id-ID", { maximumFractionDigits: 6 })}{" "}
                        {row.ingredient.baseUnit}
                      </td>
                      <td className="px-4 py-4 text-right text-muted-foreground">
                        {formatIdr(p)} / {row.ingredient.baseUnit}
                      </td>
                      <td className="px-4 py-4 text-right font-bold">
                        {formatIdr(line)}
                      </td>
                      <td className="px-4 py-4 align-top">
                        <form
                          className="grid max-w-[220px] grid-cols-2 gap-2"
                          action={updateRecipeItem.bind(null, recipeId, row.id)}
                        >
                          <div>
                            <label className="sr-only" htmlFor={`q-${row.id}`}>
                              Qty
                            </label>
                            <input
                              id={`q-${row.id}`}
                              name="quantityUsed"
                              required
                              inputMode="decimal"
                              className={input}
                              defaultValue={row.quantityUsed}
                            />
                          </div>
                          <div>
                            <label className="sr-only" htmlFor={`w-${row.id}`}>
                              Wastage
                            </label>
                            <input
                              id={`w-${row.id}`}
                              name="wastageFactor"
                              required
                              inputMode="decimal"
                              className={input}
                              defaultValue={row.wastageFactor}
                            />
                          </div>
                          <div className="col-span-2">
                            <SubmitButton
                              pendingText="Menyimpan..."
                              variant="secondary"
                              className="w-full text-xs"
                            >
                              Simpan baris
                            </SubmitButton>
                          </div>
                        </form>
                        <form
                          className="mt-1"
                          action={removeRecipeItem.bind(null, recipeId, row.id)}
                        >
                          <SubmitButton
                            pendingText="Menghapus..."
                            variant="ghost"
                            className="w-full text-xs text-destructive hover:text-destructive"
                          >
                            Hapus
                          </SubmitButton>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ul className="space-y-4 md:hidden">
            {items.map((row, idx) => {
              const p = num(row.ingredient.currentPricePerBaseUnit);
              const q = num(row.quantityUsed);
              const w = num(row.wastageFactor);
              const line = lineItemHpp(q, p, w);
              const alert = alertMap.get(row.ingredientId);
              return (
                <li
                  key={row.id}
                  className={`rounded-xl p-4 ${
                    alert
                      ? "bg-amber-50 dark:bg-amber-950/30"
                      : "bg-white dark:bg-card"
                  }`}
                >
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="flex gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e7e8e9] dark:bg-muted">
                        <RecipeIngredientIcon index={idx} />
                      </div>
                      <div>
                        <p className="font-bold">{row.ingredient.name}</p>
                        <p className="text-xs text-muted-foreground">
                          @ {formatIdr(p)} / {row.ingredient.baseUnit}
                        </p>
                        {alert ? (
                          <p className="mt-1 text-[10px] font-medium text-destructive">
                            Harga naik +{alert.pctIncrease.toFixed(0)}%
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <p className="shrink-0 text-sm font-semibold text-primary">
                      {formatIdr(line)}
                    </p>
                  </div>
                  <form
                    className="mb-2 grid grid-cols-2 gap-2"
                    action={updateRecipeItem.bind(null, recipeId, row.id)}
                  >
                    <div>
                      <label className={label} htmlFor={`mq-${row.id}`}>
                        Qty ({row.ingredient.baseUnit})
                      </label>
                      <input
                        id={`mq-${row.id}`}
                        name="quantityUsed"
                        required
                        inputMode="decimal"
                        className={input}
                        defaultValue={row.quantityUsed}
                      />
                    </div>
                    <div>
                      <label className={label} htmlFor={`mw-${row.id}`}>
                        Wastage
                      </label>
                      <input
                        id={`mw-${row.id}`}
                        name="wastageFactor"
                        required
                        inputMode="decimal"
                        className={input}
                        defaultValue={row.wastageFactor}
                      />
                    </div>
                    <div className="col-span-2">
                      <SubmitButton
                        pendingText="Menyimpan..."
                        variant="secondary"
                        className="w-full"
                      >
                        Update baris
                      </SubmitButton>
                    </div>
                  </form>
                  <form action={removeRecipeItem.bind(null, recipeId, row.id)}>
                    <SubmitButton
                      pendingText="Menghapus..."
                      variant="ghost"
                      className="w-full text-destructive hover:text-destructive"
                    >
                      Hapus bahan
                    </SubmitButton>
                  </form>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
