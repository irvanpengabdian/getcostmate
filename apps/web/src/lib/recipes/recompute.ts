import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { recipeItems, recipes } from "@/db/schema";

import { lineItemHpp } from "./hpp";

function num(v: string | null): number {
  if (v == null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** Menjumlahkan BOM dan menyimpan `recipes.total_hpp`. */
export async function recomputeRecipeTotalHpp(
  userId: string,
  recipeId: string,
): Promise<number> {
  const recipe = await db.query.recipes.findFirst({
    where: and(eq(recipes.id, recipeId), eq(recipes.userId, userId)),
    columns: { id: true },
  });
  if (!recipe) return 0;

  const items = await db.query.recipeItems.findMany({
    where: eq(recipeItems.recipeId, recipeId),
    with: { ingredient: true },
    orderBy: (t, { asc }) => [asc(t.sortOrder), asc(t.id)],
  });

  let total = 0;
  for (const row of items) {
    const q = num(row.quantityUsed);
    const w = num(row.wastageFactor);
    const p = num(row.ingredient.currentPricePerBaseUnit);
    total += lineItemHpp(q, p, w);
  }

  await db
    .update(recipes)
    .set({
      totalHpp: String(total),
      updatedAt: new Date(),
    })
    .where(and(eq(recipes.id, recipeId), eq(recipes.userId, userId)));

  return total;
}

/** Setelah harga bahan berubah: resep yang memakai bahan tersebut. Mengembalikan id resep untuk revalidatePath. */
export async function recomputeRecipesUsingIngredient(
  userId: string,
  ingredientId: string,
): Promise<string[]> {
  const rows = await db
    .select({ recipeId: recipeItems.recipeId })
    .from(recipeItems)
    .innerJoin(recipes, eq(recipeItems.recipeId, recipes.id))
    .where(
      and(
        eq(recipeItems.ingredientId, ingredientId),
        eq(recipes.userId, userId),
      ),
    );

  const ids = [...new Set(rows.map((r) => r.recipeId))];
  for (const id of ids) {
    await recomputeRecipeTotalHpp(userId, id);
  }
  return ids;
}
