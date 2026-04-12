import { Search } from "lucide-react";
import Link from "next/link";

import { RecipeCatalogCard } from "@/components/app/recipes/recipe-catalog-card";
import { RecipesCatalogHeader } from "@/components/app/recipes/recipes-catalog-header";
import { RecipesFab } from "@/components/app/recipes/recipes-fab";

import { RECIPE_CATEGORY_UNCATEGORIZED } from "@/lib/recipes/constants";

import {
  hasUncategorizedRecipes,
  listRecipeCategories,
  listRecipes,
} from "./actions";

function chipHref(q: string | undefined, catValue: string): string {
  const sp = new URLSearchParams();
  if (q?.trim()) sp.set("q", q.trim());
  if (catValue !== "all") sp.set("cat", catValue);
  const s = sp.toString();
  return s ? `/recipes?${s}` : "/recipes";
}

function chipClass(active: boolean): string {
  return active
    ? "rounded-full bg-[#1a365d] px-5 py-2.5 text-sm font-medium whitespace-nowrap text-white shadow-sm"
    : "rounded-full bg-[#f3f4f5] px-5 py-2.5 text-sm font-medium whitespace-nowrap text-[#43474e] transition-colors hover:bg-[#e7e8e9] dark:bg-muted dark:text-muted-foreground dark:hover:bg-muted/80";
}

export default async function RecipesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const { q, cat } = await searchParams;
  const activeCat = cat?.trim() || "all";

  const [items, categories, uncategorized] = await Promise.all([
    listRecipes(q, activeCat === "all" ? undefined : activeCat),
    listRecipeCategories(),
    hasUncategorizedRecipes(),
  ]);

  const chips: { label: string; value: string }[] = [
    { label: "Semua", value: "all" },
    ...(uncategorized
      ? [{ label: "Tanpa kategori", value: RECIPE_CATEGORY_UNCATEGORIZED }]
      : []),
    ...categories.map((c) => ({ label: c, value: c })),
  ];

  return (
    <>
      <RecipesCatalogHeader />
      <main className="mx-auto w-full max-w-5xl bg-[#f3f4f5] px-6 pb-32 pt-8 dark:bg-background">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <form className="group relative flex-1" action="/recipes" method="get">
            {activeCat !== "all" ? (
              <input type="hidden" name="cat" value={activeCat} />
            ) : null}
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#74777f] transition-colors group-focus-within:text-primary"
              aria-hidden
            />
            <input
              name="q"
              defaultValue={q ?? ""}
              className="w-full rounded-xl border-0 bg-[#e1e3e4] py-4 pl-12 pr-4 text-sm text-foreground transition-all placeholder:text-[#74777f]/60 focus:bg-white focus:ring-0 dark:bg-muted dark:focus:bg-background"
              placeholder="Cari resep, bahan, atau kategori..."
              type="search"
              autoComplete="off"
            />
            <div className="pointer-events-none absolute bottom-0 left-1/2 h-0.5 w-0 -translate-x-1/2 bg-primary transition-all duration-300 group-focus-within:w-full" />
          </form>
          <div className="-mx-1 flex max-w-full items-center gap-3 overflow-x-auto pb-2 [scrollbar-width:none] md:pb-0 [&::-webkit-scrollbar]:hidden">
            {chips.map((c) => {
              const active = activeCat === c.value;
              return (
                <Link
                  key={c.value}
                  href={chipHref(q, c.value)}
                  className={chipClass(active)}
                  scroll={false}
                >
                  {c.label}
                </Link>
              );
            })}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-[0_8px_24px_rgba(25,28,29,0.06)] dark:bg-card">
            <p className="text-sm text-muted-foreground">
              {q || activeCat !== "all"
                ? "Tidak ada resep yang cocok."
                : "Belum ada resep. Buat resep pertama untuk menghitung HPP."}
            </p>
            {!q && activeCat === "all" ? (
              <Link
                href="/recipes/new"
                className="mt-4 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                Tambah resep
              </Link>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((r) => (
              <RecipeCatalogCard key={r.id} recipe={r} />
            ))}
          </div>
        )}
      </main>
      <RecipesFab />
    </>
  );
}
