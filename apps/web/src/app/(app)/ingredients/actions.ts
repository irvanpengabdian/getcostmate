"use server";

import { and, eq, ilike } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { ingredients } from "@/db/schema";
import { requireAppUser } from "@/lib/auth/app-user";
import { ingredientUpsertSchema } from "@/lib/ingredients/schemas";

export async function listIngredients(search?: string) {
  const appUser = await requireAppUser();
  const q = search?.trim();

  const where = q
    ? and(eq(ingredients.userId, appUser.id), ilike(ingredients.name, `%${q}%`))
    : eq(ingredients.userId, appUser.id);

  return db.query.ingredients.findMany({
    where,
    orderBy: (t, { asc }) => [asc(t.name)],
  });
}

export async function createIngredient(formData: FormData) {
  const appUser = await requireAppUser();
  const parsed = ingredientUpsertSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    baseUnit: formData.get("baseUnit"),
    purchaseUnit: formData.get("purchaseUnit"),
    conversionRate: formData.get("conversionRate"),
    currentPricePerBaseUnit: formData.get("currentPricePerBaseUnit"),
  });

  if (!parsed.success) {
    throw new Error("Invalid ingredient payload");
  }

  const v = parsed.data;
  await db.insert(ingredients).values({
    userId: appUser.id,
    name: v.name,
    description: v.description ? v.description : null,
    baseUnit: v.baseUnit,
    purchaseUnit: v.purchaseUnit,
    conversionRate: String(v.conversionRate),
    currentPricePerBaseUnit: String(v.currentPricePerBaseUnit),
  });

  revalidatePath("/ingredients");
}

export async function updateIngredient(id: string, formData: FormData) {
  const appUser = await requireAppUser();
  const parsed = ingredientUpsertSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    baseUnit: formData.get("baseUnit"),
    purchaseUnit: formData.get("purchaseUnit"),
    conversionRate: formData.get("conversionRate"),
    currentPricePerBaseUnit: formData.get("currentPricePerBaseUnit"),
  });

  if (!parsed.success) {
    throw new Error("Invalid ingredient payload");
  }

  const v = parsed.data;
  await db
    .update(ingredients)
    .set({
      name: v.name,
      description: v.description ? v.description : null,
      baseUnit: v.baseUnit,
      purchaseUnit: v.purchaseUnit,
      conversionRate: String(v.conversionRate),
      currentPricePerBaseUnit: String(v.currentPricePerBaseUnit),
    })
    .where(and(eq(ingredients.id, id), eq(ingredients.userId, appUser.id)));

  revalidatePath("/ingredients");
}

export async function deleteIngredient(id: string) {
  const appUser = await requireAppUser();

  await db
    .delete(ingredients)
    .where(and(eq(ingredients.id, id), eq(ingredients.userId, appUser.id)));

  revalidatePath("/ingredients");
}

