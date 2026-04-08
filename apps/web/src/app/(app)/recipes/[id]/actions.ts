"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { ingredients, recipeItems, recipes } from "@/db/schema";
import { requireAppUser } from "@/lib/auth/app-user";
import { recomputeRecipeTotalHpp } from "@/lib/recipes/recompute";
import { assertValidRecipeCoverUrl } from "@/lib/storage/recipe-cover-url";
import {
  recipeItemUpdateSchema,
  recipeItemUpsertSchema,
  recipeMetaUpdateSchema,
} from "@/lib/recipes/schemas";

async function requireOwnedRecipe(userId: string, recipeId: string) {
  const r = await db.query.recipes.findFirst({
    where: and(eq(recipes.id, recipeId), eq(recipes.userId, userId)),
    columns: { id: true },
  });
  return r != null;
}

function revalidateRecipePaths(recipeId: string) {
  revalidatePath("/recipes");
  revalidatePath(`/recipes/${recipeId}`);
  revalidatePath(`/recipes/${recipeId}/pilih-bahan`);
  revalidatePath("/dashboard");
}

export async function addRecipeItemsBatch(
  recipeId: string,
  ingredientIds: string[],
) {
  const appUser = await requireAppUser();
  if (!(await requireOwnedRecipe(appUser.id, recipeId))) {
    throw new Error("Resep tidak ditemukan");
  }

  const unique = [...new Set(ingredientIds)];
  const existingItems = await db.query.recipeItems.findMany({
    where: eq(recipeItems.recipeId, recipeId),
    columns: { ingredientId: true, sortOrder: true },
  });
  const existingIds = new Set(existingItems.map((i) => i.ingredientId));
  let nextSort =
    existingItems.reduce((m, r) => Math.max(m, r.sortOrder), -1) + 1;

  for (const ingredientId of unique) {
    if (existingIds.has(ingredientId)) continue;

    const ing = await db.query.ingredients.findFirst({
      where: and(
        eq(ingredients.id, ingredientId),
        eq(ingredients.userId, appUser.id),
      ),
    });
    if (!ing) continue;

    await db.insert(recipeItems).values({
      recipeId,
      ingredientId,
      quantityUsed: "1",
      wastageFactor: "0",
      sortOrder: nextSort,
    });
    nextSort += 1;
    existingIds.add(ingredientId);
  }

  await recomputeRecipeTotalHpp(appUser.id, recipeId);
  revalidateRecipePaths(recipeId);
}

export type RecipeBatchAddState = { ok: boolean; error?: string };

export async function addRecipeItemsBatchFormAction(
  _prev: RecipeBatchAddState | null,
  formData: FormData,
): Promise<RecipeBatchAddState> {
  const recipeId = String(formData.get("recipeId") ?? "").trim();
  const raw = String(formData.get("ingredientIds") ?? "[]");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "Format data tidak valid." };
  }
  if (!Array.isArray(parsed) || !parsed.every((x) => typeof x === "string")) {
    return { ok: false, error: "Pilih minimal satu bahan." };
  }
  const ids = parsed as string[];
  if (ids.length === 0) {
    return { ok: false, error: "Pilih minimal satu bahan." };
  }
  try {
    await addRecipeItemsBatch(recipeId, ids);
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Gagal menyimpan bahan.",
    };
  }
}

export async function updateRecipeMeta(recipeId: string, formData: FormData) {
  const appUser = await requireAppUser();
  if (!(await requireOwnedRecipe(appUser.id, recipeId))) {
    throw new Error("Resep tidak ditemukan");
  }

  const parsed = recipeMetaUpdateSchema.safeParse({
    productName: formData.get("productName"),
    category: formData.get("category"),
    sellingPrice: formData.get("sellingPrice"),
    yieldPortions: formData.get("yieldPortions"),
    coverImageUrl: formData.get("coverImageUrl"),
  });
  if (!parsed.success) throw new Error("Data tidak valid");

  const v = parsed.data;
  if (v.coverImageUrl) {
    assertValidRecipeCoverUrl(v.coverImageUrl, appUser.id);
  }

  await db
    .update(recipes)
    .set({
      productName: v.productName,
      category: v.category ? v.category : null,
      sellingPrice: String(v.sellingPrice),
      yieldPortions: v.yieldPortions,
      coverImageUrl: v.coverImageUrl ?? null,
      updatedAt: new Date(),
    })
    .where(and(eq(recipes.id, recipeId), eq(recipes.userId, appUser.id)));

  revalidateRecipePaths(recipeId);
}

export async function addRecipeItem(recipeId: string, formData: FormData) {
  const appUser = await requireAppUser();
  if (!(await requireOwnedRecipe(appUser.id, recipeId))) {
    throw new Error("Resep tidak ditemukan");
  }

  const parsed = recipeItemUpsertSchema.safeParse({
    ingredientId: formData.get("ingredientId"),
    quantityUsed: formData.get("quantityUsed"),
    wastageFactor: formData.get("wastageFactor"),
  });
  if (!parsed.success) throw new Error("Item tidak valid");

  const v = parsed.data;

  const ing = await db.query.ingredients.findFirst({
    where: and(
      eq(ingredients.id, v.ingredientId),
      eq(ingredients.userId, appUser.id),
    ),
  });
  if (!ing) throw new Error("Bahan tidak ditemukan");

  const dup = await db.query.recipeItems.findFirst({
    where: and(
      eq(recipeItems.recipeId, recipeId),
      eq(recipeItems.ingredientId, v.ingredientId),
    ),
    columns: { id: true },
  });
  if (dup) throw new Error("Bahan ini sudah ada di resep. Ubah jumlah atau hapus dulu.");

  const existing = await db.query.recipeItems.findMany({
    where: eq(recipeItems.recipeId, recipeId),
    columns: { sortOrder: true },
  });
  const nextSort =
    existing.reduce((m, r) => Math.max(m, r.sortOrder), -1) + 1;

  await db.insert(recipeItems).values({
    recipeId,
    ingredientId: v.ingredientId,
    quantityUsed: String(v.quantityUsed),
    wastageFactor: String(v.wastageFactor),
    sortOrder: nextSort,
  });

  await recomputeRecipeTotalHpp(appUser.id, recipeId);
  revalidateRecipePaths(recipeId);
}

export async function updateRecipeItem(
  recipeId: string,
  itemId: string,
  formData: FormData,
) {
  const appUser = await requireAppUser();
  if (!(await requireOwnedRecipe(appUser.id, recipeId))) {
    throw new Error("Resep tidak ditemukan");
  }

  const item = await db.query.recipeItems.findFirst({
    where: and(eq(recipeItems.id, itemId), eq(recipeItems.recipeId, recipeId)),
    columns: { id: true },
  });
  if (!item) throw new Error("Item tidak ditemukan");

  const parsed = recipeItemUpdateSchema.safeParse({
    quantityUsed: formData.get("quantityUsed"),
    wastageFactor: formData.get("wastageFactor"),
  });
  if (!parsed.success) throw new Error("Nilai tidak valid");

  const v = parsed.data;

  await db
    .update(recipeItems)
    .set({
      quantityUsed: String(v.quantityUsed),
      wastageFactor: String(v.wastageFactor),
      updatedAt: new Date(),
    })
    .where(eq(recipeItems.id, itemId));

  await recomputeRecipeTotalHpp(appUser.id, recipeId);
  revalidateRecipePaths(recipeId);
}

export async function removeRecipeItem(recipeId: string, itemId: string) {
  const appUser = await requireAppUser();
  if (!(await requireOwnedRecipe(appUser.id, recipeId))) {
    throw new Error("Resep tidak ditemukan");
  }

  await db
    .delete(recipeItems)
    .where(and(eq(recipeItems.id, itemId), eq(recipeItems.recipeId, recipeId)));

  await recomputeRecipeTotalHpp(appUser.id, recipeId);
  revalidateRecipePaths(recipeId);
}

export type RecipeItemAddFormState = { ok: boolean; error?: string };

export async function addRecipeItemFormAction(
  _prev: RecipeItemAddFormState | null,
  formData: FormData,
): Promise<RecipeItemAddFormState> {
  const recipeId = String(formData.get("recipeId") ?? "").trim();
  if (!recipeId) return { ok: false, error: "Resep tidak valid." };
  try {
    await addRecipeItem(recipeId, formData);
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Gagal menambah bahan.",
    };
  }
}
