"use server";

import { and, eq, ilike, isNull, or, type SQL } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { db } from "@/db";
import { recipes } from "@/db/schema";
import { requireAppUser } from "@/lib/auth/app-user";
import { RECIPE_CATEGORY_UNCATEGORIZED } from "@/lib/recipes/constants";
import { recipeCreateSchema } from "@/lib/recipes/schemas";
import { assertValidRecipeCoverUrl } from "@/lib/storage/recipe-cover-url";

export async function listRecipeCategories(): Promise<string[]> {
  const appUser = await requireAppUser();
  const rows = await db
    .selectDistinct({ category: recipes.category })
    .from(recipes)
    .where(eq(recipes.userId, appUser.id));

  const cats = rows
    .map((r) => r.category)
    .filter((c): c is string => c != null && String(c).trim() !== "");

  return [...new Set(cats)].sort((a, b) => a.localeCompare(b, "id"));
}

export async function listRecipes(search?: string, category?: string) {
  const appUser = await requireAppUser();
  const q = search?.trim();
  const cat = category?.trim();

  const conditions: SQL[] = [eq(recipes.userId, appUser.id)];

  if (q) {
    conditions.push(ilike(recipes.productName, `%${q}%`));
  }
  if (cat && cat !== "all") {
    if (cat === RECIPE_CATEGORY_UNCATEGORIZED) {
      const uncategorized = or(
        isNull(recipes.category),
        eq(recipes.category, ""),
      );
      if (uncategorized) conditions.push(uncategorized);
    } else {
      conditions.push(eq(recipes.category, cat));
    }
  }

  const where =
    conditions.length === 1 ? conditions[0]! : and(...conditions);

  return db.query.recipes.findMany({
    where,
    orderBy: (t, { asc }) => [asc(t.productName)],
  });
}

export async function hasUncategorizedRecipes(): Promise<boolean> {
  const appUser = await requireAppUser();
  const r = await db.query.recipes.findFirst({
    where: and(
      eq(recipes.userId, appUser.id),
      or(isNull(recipes.category), eq(recipes.category, "")),
    ),
    columns: { id: true },
  });
  return r != null;
}

export async function createRecipe(formData: FormData) {
  const appUser = await requireAppUser();
  const parsed = recipeCreateSchema.safeParse({
    productName: formData.get("productName"),
    category: formData.get("category"),
    sellingPrice: formData.get("sellingPrice"),
    yieldPortions: formData.get("yieldPortions"),
    coverImageUrl: formData.get("coverImageUrl"),
  });

  if (!parsed.success) {
    throw new Error("Data resep tidak valid");
  }

  const v = parsed.data;
  if (v.coverImageUrl) {
    assertValidRecipeCoverUrl(v.coverImageUrl, appUser.id);
  }

  const [row] = await db
    .insert(recipes)
    .values({
      userId: appUser.id,
      productName: v.productName,
      category: v.category ? v.category : null,
      sellingPrice: String(v.sellingPrice),
      yieldPortions: v.yieldPortions,
      totalHpp: "0",
      coverImageUrl: v.coverImageUrl ?? null,
    })
    .returning({ id: recipes.id });

  if (!row) throw new Error("Gagal membuat resep");

  revalidatePath("/recipes");
  revalidatePath("/dashboard");
  redirect(`/recipes/${row.id}`);
}

export async function deleteRecipe(recipeId: string, formData: FormData) {
  void formData;
  const appUser = await requireAppUser();
  await db
    .delete(recipes)
    .where(and(eq(recipes.id, recipeId), eq(recipes.userId, appUser.id)));

  revalidatePath("/recipes");
  revalidatePath("/dashboard");
  redirect("/recipes");
}
