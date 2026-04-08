"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { ingredients, inventoryLogs } from "@/db/schema";
import { requireAppUser } from "@/lib/auth/app-user";
import { purchaseLogCreateSchema } from "@/lib/inventory/schemas";
import { logServerEvent } from "@/lib/observability/server-log";
import { nextMovingAveragePricePerBaseUnit } from "@/lib/ingredients/moving-average";
import { recomputeRecipesUsingIngredient } from "@/lib/recipes/recompute";

function parsePurchasedAt(raw: string | undefined): Date {
  if (!raw?.trim()) return new Date();
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

export async function createPurchaseLog(
  ingredientId: string,
  formData: FormData,
) {
  const appUser = await requireAppUser();

  const ing = await db.query.ingredients.findFirst({
    where: and(
      eq(ingredients.id, ingredientId),
      eq(ingredients.userId, appUser.id),
    ),
  });
  if (!ing) throw new Error("Bahan tidak ditemukan");

  const conv = Number(ing.conversionRate);
  if (!Number.isFinite(conv) || conv <= 0) {
    throw new Error("Konversi bahan tidak valid; ubah di pengaturan bahan.");
  }

  const parsed = purchaseLogCreateSchema.safeParse({
    vendorName: formData.get("vendorName"),
    quantity: formData.get("quantity"),
    priceAtPurchase: formData.get("priceAtPurchase"),
    purchasedAt: formData.get("purchasedAt"),
  });

  if (!parsed.success) {
    const first = parsed.error.flatten().fieldErrors;
    const msg =
      first.quantity?.[0] ??
      first.priceAtPurchase?.[0] ??
      "Data pembelian tidak valid";
    throw new Error(msg);
  }

  const v = parsed.data;
  const qtyPurchase = v.quantity;
  const qtyBase = qtyPurchase * conv;
  const pricePerBase = v.priceAtPurchase / conv;
  const purchasedAt = parsePurchasedAt(v.purchasedAt);

  const stockBefore = Number(ing.currentStockInBaseUnit);
  const stockBeforeSafe = Number.isFinite(stockBefore) ? stockBefore : 0;
  const stockAfter = stockBeforeSafe + qtyBase;

  const prevAvg = Number(ing.currentPricePerBaseUnit);
  const newAvgPerBase = nextMovingAveragePricePerBaseUnit({
    stockBeforeBase: stockBeforeSafe,
    currentAvgPricePerBase: Number.isFinite(prevAvg) ? prevAvg : 0,
    qtyIncomingBase: qtyBase,
    incomingPricePerBase: pricePerBase,
  });

  // neon-http driver does not support db.transaction(); run steps in order.
  await db.insert(inventoryLogs).values({
    userId: appUser.id,
    ingredientId,
    logType: "purchase",
    vendorName: v.vendorName ? v.vendorName : null,
    priceAtPurchase: String(v.priceAtPurchase),
    quantity: String(qtyPurchase),
    quantityInBaseUnit: String(qtyBase),
    purchasedAt,
  });

  await db
    .update(ingredients)
    .set({
      currentStockInBaseUnit: String(stockAfter),
      currentPricePerBaseUnit: String(newAvgPerBase),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(ingredients.id, ingredientId),
        eq(ingredients.userId, appUser.id),
      ),
    );

  const affectedRecipes = await recomputeRecipesUsingIngredient(
    appUser.id,
    ingredientId,
  );
  logServerEvent("inventory.purchase_saved", {
    recipesUpdated: affectedRecipes.length,
  });
  for (const rid of affectedRecipes) {
    revalidatePath(`/recipes/${rid}`);
  }

  revalidatePath("/ingredients");
  revalidatePath(`/ingredients/${ingredientId}/inventory`);
  revalidatePath("/inventory");
  revalidatePath("/recipes");
  revalidatePath("/dashboard");
}

export type PurchaseLogFormState = { ok: boolean; error?: string };

export async function purchaseLogFormAction(
  _prev: PurchaseLogFormState | null,
  formData: FormData,
): Promise<PurchaseLogFormState> {
  const ingredientId = String(formData.get("ingredientId") ?? "").trim();
  if (!ingredientId) {
    return { ok: false, error: "Bahan tidak valid." };
  }
  try {
    await createPurchaseLog(ingredientId, formData);
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Gagal menyimpan pembelian.",
    };
  }
}

export async function listLogsForIngredient(ingredientId: string) {
  const appUser = await requireAppUser();

  const ing = await db.query.ingredients.findFirst({
    where: and(
      eq(ingredients.id, ingredientId),
      eq(ingredients.userId, appUser.id),
    ),
    columns: { id: true },
  });
  if (!ing) return [];

  return db.query.inventoryLogs.findMany({
    where: and(
      eq(inventoryLogs.ingredientId, ingredientId),
      eq(inventoryLogs.userId, appUser.id),
    ),
    orderBy: (t, { desc }) => [desc(t.purchasedAt), desc(t.id)],
  });
}
