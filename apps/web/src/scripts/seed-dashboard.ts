/**
 * Seeds ingredients, purchase logs, recipes (with cover photos), and BOM for realistic QA.
 *
 * Required env (via `.env.local` + dotenv-cli):
 *   DATABASE_URL
 *   SEED_CLERK_USER_ID — Clerk user id (`user_...`) after one successful sign-in
 *
 * Recommended:
 *   SEED_REPLACE=1 — delete this user's ingredients, logs, recipes, and recipe items first
 *
 * `total_hpp` on each recipe is recomputed from BOM + harga bahan (recomputeRecipeTotalHpp).
 *
 * Run (from apps/web): npm run db:seed
 *   PowerShell: $env:SEED_REPLACE="1"; $env:SEED_CLERK_USER_ID="user_..."; npm run db:seed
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
import { recomputeRecipeTotalHpp } from "@/lib/recipes/recompute";

/** Unsplash — food/drink; hotlink OK for demo seed. */
const COVER: Record<string, string> = {
  "Es Kopi Susu Aren":
    "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=960&auto=format&fit=crop&q=80",
  "Iced Lemon Tea":
    "https://images.unsplash.com/photo-1556679343-c7306c1978bc?w=960&auto=format&fit=crop&q=80",
  "Matcha Latte":
    "https://images.unsplash.com/photo-1515825838458-f2a94b201604?w=960&auto=format&fit=crop&q=80",
  "Nasi Goreng Spesial":
    "https://images.unsplash.com/photo-1603133872878-684f208fb84a?w=960&auto=format&fit=crop&q=80",
  "Grilled Salmon Salad":
    "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=960&auto=format&fit=crop&q=80",
  "Keripik Kentang":
    "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=960&auto=format&fit=crop&q=80",
  "Ayam Geprek":
    "https://images.unsplash.com/photo-1626082927389-6cd098cdc66e?w=960&auto=format&fit=crop&q=80",
  "Es Teh Manis":
    "https://images.unsplash.com/photo-1597481499759-3b064cca2fdb?w=960&auto=format&fit=crop&q=80",
  "Mie Ayam":
    "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=960&auto=format&fit=crop&q=80",
  Americano:
    "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=960&auto=format&fit=crop&q=80",
  Cappuccino:
    "https://images.unsplash.com/photo-1572442388796-11608a4e912e?w=960&auto=format&fit=crop&q=80",
  "Juice Jeruk Segar":
    "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=960&auto=format&fit=crop&q=80",
};

async function clearUserData(userId: string) {
  await db.delete(recipes).where(eq(recipes.userId, userId));
  await db.delete(inventoryLogs).where(eq(inventoryLogs.userId, userId));
  await db.delete(ingredients).where(eq(ingredients.userId, userId));
}

type InsIng = typeof ingredients.$inferInsert;

function day(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() - offset);
  return d;
}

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
      description: "Dada ayam fillet",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "55000",
      currentStockInBaseUnit: "68",
    },
    {
      userId,
      name: "Ikan Salmon Fillet",
      description: "Sashimi grade",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "220000",
      currentStockInBaseUnit: "16.5",
    },
    {
      userId,
      name: "Kopi Bubuk Arabika",
      description: "Blend medium roast",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "180000",
      currentStockInBaseUnit: "7.5",
    },
    {
      userId,
      name: "Gula Aren",
      description: "Gula aren cair / blok",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "120000",
      currentStockInBaseUnit: "14",
    },
    {
      userId,
      name: "Susu UHT Full Cream",
      description: "1L",
      baseUnit: "liter",
      purchaseUnit: "liter",
      conversionRate: "1",
      currentPricePerBaseUnit: "18000",
      currentStockInBaseUnit: "58",
    },
    {
      userId,
      name: "Minyak Goreng",
      description: "Curah / kemasan",
      baseUnit: "liter",
      purchaseUnit: "liter",
      conversionRate: "1",
      currentPricePerBaseUnit: "45000",
      currentStockInBaseUnit: "32",
    },
    {
      userId,
      name: "Lemon",
      description: "Segar",
      baseUnit: "pcs",
      purchaseUnit: "pcs",
      conversionRate: "1",
      currentPricePerBaseUnit: "3500",
      currentStockInBaseUnit: "90",
    },
    {
      userId,
      name: "Teh Celup",
      description: "Hitam / melati",
      baseUnit: "sachet",
      purchaseUnit: "sachet",
      conversionRate: "1",
      currentPricePerBaseUnit: "600",
      currentStockInBaseUnit: "480",
    },
    {
      userId,
      name: "Kentang",
      description: "Lokal",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "15000",
      currentStockInBaseUnit: "52",
    },
    {
      userId,
      name: "Beras Premium",
      description: "Pandanwangi",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "14500",
      currentStockInBaseUnit: "120",
    },
    {
      userId,
      name: "Telur Ayam",
      description: "Grade A",
      baseUnit: "pcs",
      purchaseUnit: "pcs",
      conversionRate: "1",
      currentPricePerBaseUnit: "2800",
      currentStockInBaseUnit: "240",
    },
    {
      userId,
      name: "Bawang Merah",
      description: "Kupas",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "36000",
      currentStockInBaseUnit: "18",
    },
    {
      userId,
      name: "Bawang Putih",
      description: "Kupas",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "42000",
      currentStockInBaseUnit: "12",
    },
    {
      userId,
      name: "Cabai Rawit",
      description: "Segar",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "88000",
      currentStockInBaseUnit: "6",
    },
    {
      userId,
      name: "Kecap Manis",
      description: "Botol",
      baseUnit: "liter",
      purchaseUnit: "liter",
      conversionRate: "1",
      currentPricePerBaseUnit: "29000",
      currentStockInBaseUnit: "11",
    },
    {
      userId,
      name: "Garam Halus",
      description: "Dapur",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "7500",
      currentStockInBaseUnit: "22",
    },
    {
      userId,
      name: "Matcha Bubuk",
      description: "Ceremonial blend",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "920000",
      currentStockInBaseUnit: "1.8",
    },
    {
      userId,
      name: "Mie Telur Kering",
      description: "Mie kering",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "24000",
      currentStockInBaseUnit: "35",
    },
    {
      userId,
      name: "Tepung Terigu",
      description: "Protein sedang",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "12500",
      currentStockInBaseUnit: "28",
    },
    {
      userId,
      name: "Jeruk Peras",
      description: "Valencia / lokal",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "18000",
      currentStockInBaseUnit: "25",
    },
    {
      userId,
      name: "Mentega Unsalted",
      description: "Block",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "165000",
      currentStockInBaseUnit: "4",
    },
    {
      userId,
      name: "Selada Keriting",
      description: "Segar",
      baseUnit: "kg",
      purchaseUnit: "kg",
      conversionRate: "1",
      currentPricePerBaseUnit: "48000",
      currentStockInBaseUnit: "3.5",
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

  type Log = typeof inventoryLogs.$inferInsert;
  const purchasePairs: {
    name: string;
    older: Omit<Log, "userId" | "ingredientId">;
    newer: Omit<Log, "userId" | "ingredientId">;
  }[] = [
    {
      name: "Daging Ayam Fillet",
      older: {
        logType: "purchase",
        vendorName: "Supplier Ayam Jaya",
        priceAtPurchase: "50000",
        quantity: "28",
        quantityInBaseUnit: "28",
        purchasedAt: day(18),
      },
      newer: {
        logType: "purchase",
        vendorName: "Supplier Ayam Jaya",
        priceAtPurchase: "55000",
        quantity: "40",
        quantityInBaseUnit: "40",
        purchasedAt: day(3),
      },
    },
    {
      name: "Ikan Salmon Fillet",
      older: {
        logType: "purchase",
        vendorName: "Cold Chain Indo",
        priceAtPurchase: "190000",
        quantity: "8",
        quantityInBaseUnit: "8",
        purchasedAt: day(20),
      },
      newer: {
        logType: "purchase",
        vendorName: "Cold Chain Indo",
        priceAtPurchase: "220000",
        quantity: "10",
        quantityInBaseUnit: "10",
        purchasedAt: day(4),
      },
    },
    {
      name: "Kopi Bubuk Arabika",
      older: {
        logType: "purchase",
        vendorName: "Roastery Bandung",
        priceAtPurchase: "155000",
        quantity: "3",
        quantityInBaseUnit: "3",
        purchasedAt: day(25),
      },
      newer: {
        logType: "purchase",
        vendorName: "Roastery Bandung",
        priceAtPurchase: "180000",
        quantity: "5",
        quantityInBaseUnit: "5",
        purchasedAt: day(5),
      },
    },
    {
      name: "Minyak Goreng",
      older: {
        logType: "purchase",
        vendorName: "Grosir Harian",
        priceAtPurchase: "38000",
        quantity: "18",
        quantityInBaseUnit: "18",
        purchasedAt: day(16),
      },
      newer: {
        logType: "purchase",
        vendorName: "Grosir Harian",
        priceAtPurchase: "45000",
        quantity: "20",
        quantityInBaseUnit: "20",
        purchasedAt: day(2),
      },
    },
    {
      name: "Kentang",
      older: {
        logType: "purchase",
        vendorName: "Pasar Induk",
        priceAtPurchase: "12000",
        quantity: "25",
        quantityInBaseUnit: "25",
        purchasedAt: day(14),
      },
      newer: {
        logType: "purchase",
        vendorName: "Pasar Induk",
        priceAtPurchase: "15000",
        quantity: "30",
        quantityInBaseUnit: "30",
        purchasedAt: day(1),
      },
    },
    {
      name: "Gula Aren",
      older: {
        logType: "purchase",
        vendorName: "UMKM Organik",
        priceAtPurchase: "100000",
        quantity: "6",
        quantityInBaseUnit: "6",
        purchasedAt: day(22),
      },
      newer: {
        logType: "purchase",
        vendorName: "UMKM Organik",
        priceAtPurchase: "120000",
        quantity: "8",
        quantityInBaseUnit: "8",
        purchasedAt: day(6),
      },
    },
    {
      name: "Susu UHT Full Cream",
      older: {
        logType: "purchase",
        vendorName: "Distribusi Susu",
        priceAtPurchase: "15000",
        quantity: "24",
        quantityInBaseUnit: "24",
        purchasedAt: day(12),
      },
      newer: {
        logType: "purchase",
        vendorName: "Distribusi Susu",
        priceAtPurchase: "18000",
        quantity: "36",
        quantityInBaseUnit: "36",
        purchasedAt: day(2),
      },
    },
  ];

  const logRows: Log[] = [];
  for (const pair of purchasePairs) {
    const ing = byName(pair.name);
    logRows.push(
      { userId, ingredientId: ing.id, ...pair.older },
      { userId, ingredientId: ing.id, ...pair.newer },
    );
  }
  await db.insert(inventoryLogs).values(logRows);

  type Rec = typeof recipes.$inferInsert;
  const recipeDefs: {
    productName: string;
    category: string;
    sellingPrice: string;
    yieldPortions: number;
  }[] = [
    { productName: "Es Kopi Susu Aren", category: "Minuman", sellingPrice: "26000", yieldPortions: 1 },
    { productName: "Iced Lemon Tea", category: "Minuman", sellingPrice: "19000", yieldPortions: 1 },
    { productName: "Matcha Latte", category: "Minuman", sellingPrice: "34000", yieldPortions: 1 },
    { productName: "Nasi Goreng Spesial", category: "Makanan", sellingPrice: "38000", yieldPortions: 1 },
    { productName: "Grilled Salmon Salad", category: "Makanan", sellingPrice: "125000", yieldPortions: 1 },
    { productName: "Keripik Kentang", category: "Snack", sellingPrice: "16000", yieldPortions: 4 },
    { productName: "Ayam Geprek", category: "Makanan", sellingPrice: "32000", yieldPortions: 1 },
    { productName: "Es Teh Manis", category: "Minuman", sellingPrice: "8000", yieldPortions: 1 },
    { productName: "Mie Ayam", category: "Makanan", sellingPrice: "24000", yieldPortions: 1 },
    { productName: "Americano", category: "Minuman", sellingPrice: "18000", yieldPortions: 1 },
    { productName: "Cappuccino", category: "Minuman", sellingPrice: "28000", yieldPortions: 1 },
    { productName: "Juice Jeruk Segar", category: "Minuman", sellingPrice: "22000", yieldPortions: 1 },
  ];

  const recipeValues: Rec[] = recipeDefs.map((d) => ({
    userId,
    productName: d.productName,
    category: d.category,
    sellingPrice: d.sellingPrice,
    totalHpp: "0",
    yieldPortions: d.yieldPortions,
    coverImageUrl: COVER[d.productName] ?? null,
  }));

  const insertedRecipes = await db.insert(recipes).values(recipeValues).returning();

  const r = (name: string) => {
    const x = insertedRecipes.find((i) => i.productName === name);
    if (!x) throw new Error(`Missing recipe: ${name}`);
    return x;
  };

  type BomLine = {
    recipe: string;
    ingredient: string;
    quantityUsed: string;
    wastageFactor?: string;
    sortOrder: number;
  };

  const bom: BomLine[] = [
    {
      recipe: "Es Kopi Susu Aren",
      ingredient: "Kopi Bubuk Arabika",
      quantityUsed: "0.02",
      sortOrder: 0,
    },
    {
      recipe: "Es Kopi Susu Aren",
      ingredient: "Gula Aren",
      quantityUsed: "0.024",
      sortOrder: 1,
    },
    {
      recipe: "Es Kopi Susu Aren",
      ingredient: "Susu UHT Full Cream",
      quantityUsed: "0.16",
      sortOrder: 2,
    },
    {
      recipe: "Iced Lemon Tea",
      ingredient: "Teh Celup",
      quantityUsed: "2",
      sortOrder: 0,
    },
    {
      recipe: "Iced Lemon Tea",
      ingredient: "Lemon",
      quantityUsed: "0.08",
      sortOrder: 1,
    },
    {
      recipe: "Iced Lemon Tea",
      ingredient: "Gula Aren",
      quantityUsed: "0.018",
      sortOrder: 2,
    },
    {
      recipe: "Matcha Latte",
      ingredient: "Matcha Bubuk",
      quantityUsed: "0.012",
      sortOrder: 0,
    },
    {
      recipe: "Matcha Latte",
      ingredient: "Susu UHT Full Cream",
      quantityUsed: "0.22",
      sortOrder: 1,
    },
    {
      recipe: "Matcha Latte",
      ingredient: "Gula Aren",
      quantityUsed: "0.015",
      sortOrder: 2,
    },
    {
      recipe: "Nasi Goreng Spesial",
      ingredient: "Beras Premium",
      quantityUsed: "0.22",
      sortOrder: 0,
    },
    {
      recipe: "Nasi Goreng Spesial",
      ingredient: "Daging Ayam Fillet",
      quantityUsed: "0.2",
      sortOrder: 1,
    },
    {
      recipe: "Nasi Goreng Spesial",
      ingredient: "Telur Ayam",
      quantityUsed: "1",
      sortOrder: 2,
    },
    {
      recipe: "Nasi Goreng Spesial",
      ingredient: "Bawang Merah",
      quantityUsed: "0.04",
      sortOrder: 3,
    },
    {
      recipe: "Nasi Goreng Spesial",
      ingredient: "Bawang Putih",
      quantityUsed: "0.015",
      sortOrder: 4,
    },
    {
      recipe: "Nasi Goreng Spesial",
      ingredient: "Kecap Manis",
      quantityUsed: "0.04",
      sortOrder: 5,
    },
    {
      recipe: "Nasi Goreng Spesial",
      ingredient: "Minyak Goreng",
      quantityUsed: "0.06",
      sortOrder: 6,
    },
    {
      recipe: "Grilled Salmon Salad",
      ingredient: "Ikan Salmon Fillet",
      quantityUsed: "0.28",
      sortOrder: 0,
    },
    {
      recipe: "Grilled Salmon Salad",
      ingredient: "Selada Keriting",
      quantityUsed: "0.12",
      sortOrder: 1,
    },
    {
      recipe: "Grilled Salmon Salad",
      ingredient: "Lemon",
      quantityUsed: "0.06",
      sortOrder: 2,
    },
    {
      recipe: "Grilled Salmon Salad",
      ingredient: "Minyak Goreng",
      quantityUsed: "0.025",
      sortOrder: 3,
    },
    {
      recipe: "Grilled Salmon Salad",
      ingredient: "Garam Halus",
      quantityUsed: "0.004",
      sortOrder: 4,
    },
    {
      recipe: "Keripik Kentang",
      ingredient: "Kentang",
      quantityUsed: "0.45",
      sortOrder: 0,
    },
    {
      recipe: "Keripik Kentang",
      ingredient: "Minyak Goreng",
      quantityUsed: "0.35",
      sortOrder: 1,
    },
    {
      recipe: "Keripik Kentang",
      ingredient: "Garam Halus",
      quantityUsed: "0.006",
      sortOrder: 2,
    },
    {
      recipe: "Ayam Geprek",
      ingredient: "Daging Ayam Fillet",
      quantityUsed: "0.32",
      sortOrder: 0,
    },
    {
      recipe: "Ayam Geprek",
      ingredient: "Tepung Terigu",
      quantityUsed: "0.08",
      sortOrder: 1,
    },
    {
      recipe: "Ayam Geprek",
      ingredient: "Minyak Goreng",
      quantityUsed: "0.45",
      sortOrder: 2,
    },
    {
      recipe: "Ayam Geprek",
      ingredient: "Cabai Rawit",
      quantityUsed: "0.025",
      sortOrder: 3,
    },
    {
      recipe: "Ayam Geprek",
      ingredient: "Bawang Putih",
      quantityUsed: "0.012",
      sortOrder: 4,
    },
    {
      recipe: "Es Teh Manis",
      ingredient: "Teh Celup",
      quantityUsed: "2",
      sortOrder: 0,
    },
    {
      recipe: "Es Teh Manis",
      ingredient: "Gula Aren",
      quantityUsed: "0.07",
      sortOrder: 1,
    },
    {
      recipe: "Es Teh Manis",
      ingredient: "Lemon",
      quantityUsed: "0.02",
      sortOrder: 2,
    },
    {
      recipe: "Mie Ayam",
      ingredient: "Mie Telur Kering",
      quantityUsed: "0.14",
      sortOrder: 0,
    },
    {
      recipe: "Mie Ayam",
      ingredient: "Daging Ayam Fillet",
      quantityUsed: "0.12",
      sortOrder: 1,
    },
    {
      recipe: "Mie Ayam",
      ingredient: "Kecap Manis",
      quantityUsed: "0.035",
      sortOrder: 2,
    },
    {
      recipe: "Mie Ayam",
      ingredient: "Minyak Goreng",
      quantityUsed: "0.03",
      sortOrder: 3,
    },
    {
      recipe: "Mie Ayam",
      ingredient: "Bawang Putih",
      quantityUsed: "0.01",
      sortOrder: 4,
    },
    {
      recipe: "Americano",
      ingredient: "Kopi Bubuk Arabika",
      quantityUsed: "0.014",
      sortOrder: 0,
    },
    {
      recipe: "Cappuccino",
      ingredient: "Kopi Bubuk Arabika",
      quantityUsed: "0.016",
      sortOrder: 0,
    },
    {
      recipe: "Cappuccino",
      ingredient: "Susu UHT Full Cream",
      quantityUsed: "0.18",
      sortOrder: 1,
    },
    {
      recipe: "Cappuccino",
      ingredient: "Mentega Unsalted",
      quantityUsed: "0.008",
      sortOrder: 2,
    },
    {
      recipe: "Juice Jeruk Segar",
      ingredient: "Jeruk Peras",
      quantityUsed: "0.35",
      sortOrder: 0,
    },
    {
      recipe: "Juice Jeruk Segar",
      ingredient: "Gula Aren",
      quantityUsed: "0.02",
      sortOrder: 1,
    },
    {
      recipe: "Juice Jeruk Segar",
      ingredient: "Lemon",
      quantityUsed: "0.03",
      sortOrder: 2,
    },
  ];

  await db.insert(recipeItems).values(
    bom.map((row) => ({
      recipeId: r(row.recipe).id,
      ingredientId: byName(row.ingredient).id,
      quantityUsed: row.quantityUsed,
      wastageFactor: row.wastageFactor ?? "0",
      sortOrder: row.sortOrder,
    })),
  );

  for (const rec of insertedRecipes) {
    await recomputeRecipeTotalHpp(userId, rec.id);
  }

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
    "Alert harga: beberapa bahan punya 2+ pembelian dengan kenaikan ≥3%.",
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
