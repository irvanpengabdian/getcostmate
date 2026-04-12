import { Filter, Search } from "lucide-react";

import { IngredientsBoard } from "@/components/app/ingredients-board";
import { TopAppBar } from "@/components/app/top-app-bar";
import type { Ingredient } from "@/db/schema";
import { formatIdr } from "@/lib/format/currency";

import { deleteIngredient, listIngredients } from "./actions";

function totalStockValue(items: Ingredient[]): number {
  return items.reduce((sum, it) => {
    const stock = Number(it.currentStockInBaseUnit);
    const price = Number(it.currentPricePerBaseUnit);
    if (!Number.isFinite(stock) || !Number.isFinite(price)) return sum;
    return sum + stock * price;
  }, 0);
}

export default async function IngredientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const items = await listIngredients(q);
  const total = totalStockValue(items);

  return (
    <>
      <TopAppBar title="Manajemen Bahan" />
      <main className="mx-auto w-full max-w-7xl bg-[#f3f4f5] px-6 pb-32 pt-8 dark:bg-background">
        <section className="mb-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Overview
              </p>
              <h2 className="font-[var(--font-heading)] text-4xl font-extrabold leading-tight tracking-tight text-primary">
                Daftar Bahan Baku
              </h2>
            </div>
            <div className="flex gap-4">
              <div className="rounded-xl bg-white px-6 py-4 shadow-[0_8px_24px_rgba(25,28,29,0.06)] dark:bg-card">
                <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Total nilai stok
                </p>
                <p className="font-[var(--font-heading)] text-2xl font-extrabold tabular-nums tracking-tight text-primary">
                  {formatIdr(total)}
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="mb-8 flex flex-col gap-4 md:flex-row">
          <form className="relative flex-1" action="/ingredients" method="get">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              name="q"
              defaultValue={q ?? ""}
              className="w-full rounded-xl bg-[#eceef0] py-3 pl-12 pr-4 text-sm shadow-[0_4px_16px_rgba(25,28,29,0.04)] transition-[background,box-shadow] duration-200 placeholder:text-muted-foreground focus:bg-white focus:shadow-[0_8px_24px_rgba(25,28,29,0.06)] focus:outline-none dark:bg-muted dark:focus:bg-background"
              placeholder="Cari bahan baku..."
              type="search"
            />
          </form>
          <button
            type="button"
            className="flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-primary shadow-[0_8px_24px_rgba(25,28,29,0.06)] transition-[transform,box-shadow] hover:shadow-[0_10px_26px_rgba(25,28,29,0.08)] dark:bg-card"
          >
            <Filter className="h-5 w-5" aria-hidden />
            Filter
          </button>
        </div>

        {items.length === 0 ? (
          <p className="mb-8 text-center text-sm text-muted-foreground">
            Belum ada bahan. Tambahkan lewat kartu &quot;Tambah Bahan Baru&quot; atau tombol +.
          </p>
        ) : null}

        <IngredientsBoard items={items} deleteIngredient={deleteIngredient} />
      </main>
    </>
  );
}
