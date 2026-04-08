/**
 * Seeds ingredients, inventory purchase logs, recipes, and recipe items for dashboard QA.
 *
 * Required env (via `.env.local` + dotenv-cli):
 *   DATABASE_URL
 *   SEED_CLERK_USER_ID — Clerk user id (`user_...`) after one successful sign-in
 *
 * Optional:
 *   SEED_REPLACE=1 — delete this user's ingredients, logs, recipes, and recipe items first
 *
 * After running, open Dashboard and compare numbers to the printed "VALIDASI" block.
 *
 * Run (from apps/web): npm run db:seed
 *   PowerShell: $env:SEED_REPLACE="1"; $env:SEED_CLERK_USER_ID="user_..."; npm run db:seed
 *   (pnpm hanya jika terpasang: pnpm db:seed)
 */

import { eq } from "drizzle-orm";

import { db } from "@/db";
import { ingredients, inventoryLogs, recipeItems, recipes, users } from "@/db/schema";
import { stockValueTotal } from "@/lib/dashboard/dashboard-metrics";
import {
  averageMarginPercent,
  enrichRecipe,
  lossMakingCount,
  type RecipeWithMargin,
} from "@/lib/dashboard/recipe-metrics";

async function clearUserData(userId: string) {
  await db.delete(recipes).where(eq(recipes.userId, userId));
  await db.delete(inventoryLogs).where(eq(inventoryLogs.userId, userId));
  await db.delete(ingredients).where(eq(ingredients.userId, userId));
}

type InsIng = typeof ingredients.$inferInsert;

async function main() {
  const clerkId = process.env.SEED_CLERK_USER_ID?.trim();
  if (!clerkId) {
    console.error("Missing SEED_CLERK_USER_ID (Clerk user id, e.g. user_xxx).");
    process.exit(1);
  }

  const user = await db.query.users.findFirst({
    where: eq(users.clerkUserId, clerkId),
  });
  if (!user) {
    console.error(
      "No users row for this Clerk id. Sign in to the app once, then run again.",
    );
    process.exit(1);
  }

  const userId = user.id;

  if (process.env.SEED_REPLACE === "1") {
    console.log("SEED_REPLACE=1 — clearing existing data for this user…");
    await clearUserData(userId);
  }

  const ingredientValues: InsIng[] = [
    {
      userId,
      name: "Daging Ayam Fillet",
      description: "Seed: dada ayam",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "55000",
      currentStockInBaseUnit: "65",
    },
    {
      userId,
      name: "Ikan Salmon Fillet",
      description: "Seed",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "220000",
      currentStockInBaseUnit: "18",
    },
    {
      userId,
      name: "Kopi Bubuk Arabika",
      description: "Seed",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "180000",
      currentStockInBaseUnit: "8",
    },
    {
      userId,
      name: "Gula Aren",
      description: "Seed",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "120000",
      currentStockInBaseUnit: "12",
    },
    {
      userId,
      name: "Susu UHT Full Cream",
      description: "Seed",
      baseUnit: "liter",
      purchaseUnit: "liter",
      conversionRate: "1",
      currentPricePerBaseUnit: "18000",
      currentStockInBaseUnit: "60",
    },
    {
      userId,
      name: "Minyak Goreng",
      description: "Seed",
      baseUnit: "liter",
      purchaseUnit: "liter",
      conversionRate: "1",
      currentPricePerBaseUnit: "45000",
      currentStockInBaseUnit: "30",
    },
    {
      userId,
      name: "Lemon",
      description: "Seed",
      baseUnit: "pcs",
      purchaseUnit: "pcs",
      conversionRate: "1",
      currentPricePerBaseUnit: "3000",
      currentStockInBaseUnit: "100",
    },
    {
      userId,
      name: "Teh Celup",
      description: "Seed",
      baseUnit: "sachet",
      purchaseUnit: "sachet",
      conversionRate: "1",
      currentPricePerBaseUnit: "500",
      currentStockInBaseUnit: "500",
    },
    {
      userId,
      name: "Kentang",
      description: "Seed",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "15000",
      currentStockInBaseUnit: "50",
    },
  ];

  const insertedIngs = await db
    .insert(ingredients)
    .values(ingredientValues)
    .returning();

  const byName = (n: string) => {
    const x = insertedIngs.find((i) => i.name === n);
    if (!x) throw new Error(`Missing ingredient: ${n}`);
    return x;
  };

  const ayam = byName("Daging Ayam Fillet");

  const day = (offset: number) => {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    return d;
  };

  await db.insert(inventoryLogs).values([
    {
      userId,
      ingredientId: ayam.id,
      logType: "purchase",
      vendorName: "Seed Supplier A",
      priceAtPurchase: "50000",
      quantity: "30",
      quantityInBaseUnit: "30",
      purchasedAt: day(14),
    },
    {
      userId,
      ingredientId: ayam.id,
      logType: "purchase",
      vendorName: "Seed Supplier B",
      priceAtPurchase: "55000",
      quantity: "40",
      quantityInBaseUnit: "40",
      purchasedAt: day(2),
    },
  ]);

  type Rec = typeof recipes.$inferInsert;
  const recipeValues: Rec[] = [
    {
      userId,
      productName: "Es Kopi Susu Aren",
      category: "Minuman",
      sellingPrice: "25000",
      totalHpp: "4500",
      yieldPortions: 1,
    },
    {
      userId,
      productName: "Iced Lemon Tea",
      category: "Minuman",
      sellingPrice: "18000",
      totalHpp: "3960",
      yieldPortions: 1,
    },
    {
      userId,
      productName: "Matcha Latte",
      category: "Minuman",
      sellingPrice: "32000",
      totalHpp: "8960",
      yieldPortions: 1,
    },
    {
      userId,
      productName: "Nasi Goreng Spesial",
      category: "Makanan",
      sellingPrice: "35000",
      totalHpp: "18500",
      yieldPortions: 1,
    },
    {
      userId,
      productName: "Grilled Salmon Salad",
      category: "Makanan",
      sellingPrice: "120000",
      totalHpp: "66000",
      yieldPortions: 1,
    },
    {
      userId,
      productName: "Keripik Kentang",
      category: "Snack",
      sellingPrice: "15000",
      totalHpp: "10500",
      yieldPortions: 1,
    },
    {
      userId,
      productName: "Ayam Geprek",
      category: "Makanan",
      sellingPrice: "28000",
      totalHpp: "24000",
      yieldPortions: 1,
    },
    {
      userId,
      productName: "Es Teh Manis",
      category: "Minuman",
      sellingPrice: "8000",
      totalHpp: "9200",
      yieldPortions: 1,
    },
    {
      userId,
      productName: "Mie Ayam",
      category: "Makanan",
      sellingPrice: "22000",
      totalHpp: "15000",
      yieldPortions: 1,
    },
  ];

  const insertedRecipes = await db.insert(recipes).values(recipeValues).returning();

  const r = (name: string) => {
    const x = insertedRecipes.find((i) => i.productName === name);
    if (!x) throw new Error(`Missing recipe: ${name}`);
    return x;
  };

  const salmon = byName("Ikan Salmon Fillet");
  const kentang = byName("Kentang");

  await db.insert(recipeItems).values([
    {
      recipeId: r("Nasi Goreng Spesial").id,
      ingredientId: ayam.id,
      quantityUsed: "0.25",
      wastageFactor: "0",
      sortOrder: 0,
    },
    {
      recipeId: r("Ayam Geprek").id,
      ingredientId: ayam.id,
      quantityUsed: "0.3",
      wastageFactor: "0",
      sortOrder: 0,
    },
    {
      recipeId: r("Mie Ayam").id,
      ingredientId: ayam.id,
      quantityUsed: "0.15",
      wastageFactor: "0",
      sortOrder: 0,
    },
    {
      recipeId: r("Grilled Salmon Salad").id,
      ingredientId: salmon.id,
      quantityUsed: "0.35",
      wastageFactor: "0",
      sortOrder: 0,
    },
    {
      recipeId: r("Keripik Kentang").id,
      ingredientId: kentang.id,
      quantityUsed: "0.4",
      wastageFactor: "0",
      sortOrder: 0,
    },
  ]);

  const allIngs = await db.query.ingredients.findMany({
    where: eq(ingredients.userId, userId),
  });
  const allRecipes = await db.query.recipes.findMany({
    where: eq(recipes.userId, userId),
  });

  const stock = stockValueTotal(allIngs);
  const avg = averageMarginPercent(allRecipes);
  const losses = lossMakingCount(allRecipes);
  const enriched = allRecipes
    .map(enrichRecipe)
    .filter(Boolean) as RecipeWithMargin[];

  const topProfitable = [...enriched]
    .sort((a, b) => b.marginPct - a.marginPct)
    .slice(0, 5);
  const topHighCost = [...enriched]
    .sort((a, b) => a.marginPct - b.marginPct)
    .slice(0, 5);

  console.log("\n── VALIDASI (bandingkan dengan Dashboard) ──");
  console.log(`Nilai stok (Σ stok × harga): Rp ${Math.round(stock).toLocaleString("id-ID")}`);
  console.log(`Rata-rata margin: ${avg != null ? `${avg.toFixed(2)}%` : "—"}`);
  console.log(`Total menu: ${allRecipes.length}`);
  console.log(`Loss-making (HPP ≥ harga): ${losses}`);
  console.log(
    `Kenaikan harga Ayam (log): ~10% (Rp 50.000 → 55.000/kg); resep terdampak: 3`,
  );
  console.log("\nTop 5 margin tertinggi:");
  topProfitable.forEach((x, i) =>
    console.log(`  ${i + 1}. ${x.productName} — ${x.marginPct.toFixed(1)}%`),
  );
  console.log("\nTop 5 margin terendah:");
  topHighCost.forEach((x, i) =>
    console.log(`  ${i + 1}. ${x.productName} — ${x.marginPct.toFixed(1)}%`),
  );
  console.log("────────────────────────────────────────────\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
