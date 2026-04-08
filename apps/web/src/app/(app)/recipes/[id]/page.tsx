import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";

import { DeleteRecipeForm } from "@/components/app/delete-recipe-form";
import { SubmitButton } from "@/components/app/submit-button";
import { RecipeCoverDropzone } from "@/components/app/recipes/recipe-cover-dropzone";
import { RecipeDetailAlertBanner } from "@/components/app/recipes/recipe-detail-alert-banner";
import { RecipeDetailBento } from "@/components/app/recipes/recipe-detail-bento";
import { RecipeDetailBom } from "@/components/app/recipes/recipe-detail-bom";
import { RecipeDetailHero } from "@/components/app/recipes/recipe-detail-hero";
import { RecipeDetailNav } from "@/components/app/recipes/recipe-detail-nav";
import { db } from "@/db";
import { recipes } from "@/db/schema";
import { getIngredientPriceAlertsForRecipe } from "@/lib/dashboard/ingredient-price-alerts";
import { requireAppUser } from "@/lib/auth/app-user";
import { estimateMaxPortionsFromStock } from "@/lib/recipes/production-estimate";

import { deleteRecipe } from "../actions";
import { updateRecipeMeta } from "./actions";

const label =
  "ml-1 text-xs font-bold uppercase tracking-wider text-[#74777f] dark:text-muted-foreground";
const input =
  "h-11 w-full rounded-xl border-0 bg-[#e1e3e4] px-3 text-sm font-medium text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:bg-white focus:ring-2 focus:ring-primary/20 dark:bg-muted dark:focus:bg-background";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const appUser = await requireAppUser();

  const recipe = await db.query.recipes.findFirst({
    where: and(eq(recipes.id, id), eq(recipes.userId, appUser.id)),
    with: {
      items: {
        orderBy: (t, { asc }) => [asc(t.sortOrder), asc(t.id)],
        with: { ingredient: true },
      },
    },
  });

  if (!recipe) notFound();

  const ingredientIds = recipe.items.map((i) => i.ingredientId);
  const recipeAlerts = await getIngredientPriceAlertsForRecipe(
    appUser.id,
    ingredientIds,
  );

  const portions = recipe.yieldPortions > 0 ? recipe.yieldPortions : 1;

  const production = estimateMaxPortionsFromStock(
    recipe.yieldPortions,
    recipe.items,
  );

  return (
    <>
      <RecipeDetailNav backHref="/recipes" />
      <main className="mx-auto w-full max-w-4xl px-4 pb-32 pt-4 md:px-6">
        <RecipeDetailHero
          recipeId={recipe.id}
          productName={recipe.productName}
          category={recipe.category}
          coverImageUrl={recipe.coverImageUrl}
        />

        <RecipeDetailAlertBanner alerts={recipeAlerts} />

        <RecipeDetailBento
          sellingPrice={recipe.sellingPrice}
          totalHpp={recipe.totalHpp}
          yieldPortions={recipe.yieldPortions}
          hasPriceAlerts={recipeAlerts.length > 0}
        />

        <RecipeDetailBom
          recipeId={id}
          items={recipe.items.map((row) => ({
            id: row.id,
            ingredientId: row.ingredientId,
            quantityUsed: row.quantityUsed,
            wastageFactor: row.wastageFactor,
            ingredient: {
              name: row.ingredient.name,
              baseUnit: row.ingredient.baseUnit,
              currentPricePerBaseUnit: row.ingredient.currentPricePerBaseUnit,
            },
          }))}
          alerts={recipeAlerts}
        />

        <section className="mb-8 rounded-xl bg-[#f3f4f5] p-6 dark:bg-muted/40">
          <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-primary">
            Estimasi produksi (stok saat ini)
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Berdasarkan stok bahan di Manajemen Bahan dan BOM untuk{" "}
            <span className="font-medium">{portions}</span> porsi per batch.
          </p>
          {recipe.items.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Tambahkan bahan pada BOM untuk menghitung porsi maksimal.
            </p>
          ) : (
            <>
              <p className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-extrabold text-primary">
                {production.maxPortions}{" "}
                <span className="text-lg font-bold text-muted-foreground">
                  porsi
                </span>
              </p>
              {production.limiting ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  Dibatasi oleh{" "}
                  <span className="font-semibold text-foreground">
                    {production.limiting.name}
                  </span>{" "}
                  (maks. ~{production.limiting.maxPortions} porsi dengan stok
                  sekarang).
                </p>
              ) : production.maxPortions === 0 && recipe.items.length > 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  Tidak bisa menghitung konsumsi per porsi — periksa kuantitas
                  bahan pada BOM (harus &gt; 0).
                </p>
              ) : null}
              <details className="mt-4 rounded-lg bg-white p-3 text-sm dark:bg-card">
                <summary className="cursor-pointer font-medium text-primary">
                  Rincian per bahan
                </summary>
                <ul className="mt-3 space-y-2 border-t border-[#e1e3e4] pt-3 dark:border-border">
                  {production.perIngredient.map((row) => (
                    <li
                      key={row.ingredientId}
                      className="flex flex-col gap-0.5 text-xs sm:flex-row sm:justify-between"
                    >
                      <span className="font-medium">{row.name}</span>
                      <span className="text-muted-foreground">
                        Stok{" "}
                        {row.stock.toLocaleString("id-ID", {
                          maximumFractionDigits: 4,
                        })}{" "}
                        {row.baseUnit} → ~{row.maxPortions} porsi
                        {row.qtyPerPortion > 0 ? (
                          <span className="block sm:inline sm:before:content-['·_']">
                            {" "}
                            ({row.qtyPerPortion.toLocaleString("id-ID", {
                              maximumFractionDigits: 6,
                            })}{" "}
                            {row.baseUnit}/porsi)
                          </span>
                        ) : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            </>
          )}
        </section>

        <section className="mb-8 rounded-xl bg-white p-6 shadow-[0_8px_24px_rgba(25,28,29,0.04)] dark:bg-card">
          <h2 className="mb-4 font-[family-name:var(--font-heading)] text-lg font-bold text-primary">
            Data resep
          </h2>
          <form className="space-y-4" action={updateRecipeMeta.bind(null, id)}>
            <RecipeCoverDropzone
              key={id}
              defaultValue={recipe.coverImageUrl}
            />
            <div className="space-y-2">
              <label className={label} htmlFor="productName">
                Nama produk
              </label>
              <input
                id="productName"
                name="productName"
                required
                className={input}
                defaultValue={recipe.productName}
              />
            </div>
            <div className="space-y-2">
              <label className={label} htmlFor="category">
                Kategori
              </label>
              <input
                id="category"
                name="category"
                className={input}
                defaultValue={recipe.category ?? ""}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className={label} htmlFor="sellingPrice">
                  Harga jual
                </label>
                <input
                  id="sellingPrice"
                  name="sellingPrice"
                  required
                  inputMode="decimal"
                  className={input}
                  defaultValue={recipe.sellingPrice}
                />
              </div>
              <div className="space-y-2">
                <label className={label} htmlFor="yieldPortions">
                  Porsi
                </label>
                <input
                  id="yieldPortions"
                  name="yieldPortions"
                  required
                  inputMode="numeric"
                  className={input}
                  defaultValue={recipe.yieldPortions}
                />
              </div>
            </div>
            <SubmitButton
              pendingText="Menyimpan..."
              variant="outline"
              className="w-full"
            >
              Simpan perubahan
            </SubmitButton>
          </form>
        </section>

        <DeleteRecipeForm deleteAction={deleteRecipe.bind(null, id)} />
      </main>
    </>
  );
}
