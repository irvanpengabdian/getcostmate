import { relations } from "drizzle-orm";
import {
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

function auditTimestamps() {
  return {
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .defaultNow()
      .notNull()
      .$onUpdateFn(() => new Date()),
  } as const;
}

export const userRole = pgEnum("user_role", ["owner", "staff"]);
export const inventoryLogType = pgEnum("inventory_log_type", [
  "purchase",
  "adjustment",
]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    clerkUserId: varchar("clerk_user_id", { length: 255 }),
    email: varchar("email", { length: 320 }).notNull(),
    passwordHash: text("password_hash"),
    businessName: varchar("business_name", { length: 160 }).notNull(),
    role: userRole("role").notNull().default("owner"),
    ...auditTimestamps(),
  },
  (t) => [
    uniqueIndex("users_email_uq").on(t.email),
    uniqueIndex("users_clerk_user_id_uq").on(t.clerkUserId),
    index("users_business_name_idx").on(t.businessName),
  ],
);

export const ingredients = pgTable(
  "ingredients",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    name: varchar("name", { length: 160 }).notNull(),
    description: text("description"),

    baseUnit: varchar("base_unit", { length: 32 }).notNull(),
    purchaseUnit: varchar("purchase_unit", { length: 32 }).notNull(),
    conversionRate: numeric("conversion_rate", { precision: 18, scale: 6 })
      .notNull()
      .default("1"),

    currentPricePerBaseUnit: numeric("current_price_per_base_unit", {
      precision: 18,
      scale: 2,
    })
      .notNull()
      .default("0"),

    currentStockInBaseUnit: numeric("current_stock_in_base_unit", {
      precision: 18,
      scale: 6,
    })
      .notNull()
      .default("0"),

    ...auditTimestamps(),
  },
  (t) => [
    index("ingredients_user_id_idx").on(t.userId),
    index("ingredients_name_idx").on(t.name),
    uniqueIndex("ingredients_user_id_name_uq").on(t.userId, t.name),
  ],
);

export const recipes = pgTable(
  "recipes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    productName: varchar("product_name", { length: 160 }).notNull(),
    category: varchar("category", { length: 64 }),

    sellingPrice: numeric("selling_price", { precision: 18, scale: 2 })
      .notNull()
      .default("0"),

    totalHpp: numeric("total_hpp", { precision: 18, scale: 2 })
      .notNull()
      .default("0"),

    yieldPortions: integer("yield_portions").notNull().default(1),

    /** URL publik foto produk (mis. R2). */
    coverImageUrl: text("cover_image_url"),

    ...auditTimestamps(),
  },
  (t) => [
    index("recipes_user_id_idx").on(t.userId),
    index("recipes_product_name_idx").on(t.productName),
    uniqueIndex("recipes_user_id_product_name_uq").on(t.userId, t.productName),
  ],
);

export const recipeItems = pgTable(
  "recipe_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    recipeId: uuid("recipe_id")
      .notNull()
      .references(() => recipes.id, { onDelete: "cascade" }),
    ingredientId: uuid("ingredient_id")
      .notNull()
      .references(() => ingredients.id, { onDelete: "restrict" }),

    quantityUsed: numeric("quantity_used", { precision: 18, scale: 6 }).notNull(),

    wastageFactor: numeric("wastage_factor", { precision: 6, scale: 4 })
      .notNull()
      .default("0"),

    sortOrder: integer("sort_order").notNull().default(0),

    ...auditTimestamps(),
  },
  (t) => [
    index("recipe_items_recipe_id_idx").on(t.recipeId),
    index("recipe_items_ingredient_id_idx").on(t.ingredientId),
    uniqueIndex("recipe_items_recipe_id_ingredient_id_uq").on(
      t.recipeId,
      t.ingredientId,
    ),
  ],
);

export const inventoryLogs = pgTable(
  "inventory_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    ingredientId: uuid("ingredient_id")
      .notNull()
      .references(() => ingredients.id, { onDelete: "cascade" }),

    logType: inventoryLogType("log_type").notNull().default("purchase"),

    vendorName: varchar("vendor_name", { length: 160 }),

    priceAtPurchase: numeric("price_at_purchase", { precision: 18, scale: 2 })
      .notNull()
      .default("0"),

    quantity: numeric("quantity", { precision: 18, scale: 6 }).notNull(),

    quantityInBaseUnit: numeric("quantity_in_base_unit", {
      precision: 18,
      scale: 6,
    }).notNull(),

    purchasedAt: timestamp("purchased_at", { withTimezone: true, mode: "date" })
      .defaultNow()
      .notNull(),

    ...auditTimestamps(),
  },
  (t) => [
    index("inventory_logs_user_id_idx").on(t.userId),
    index("inventory_logs_ingredient_id_idx").on(t.ingredientId),
    index("inventory_logs_purchased_at_idx").on(t.purchasedAt),
  ],
);

export const usersRelations = relations(users, ({ many }) => ({
  ingredients: many(ingredients),
  recipes: many(recipes),
  inventoryLogs: many(inventoryLogs),
}));

export const ingredientsRelations = relations(ingredients, ({ one, many }) => ({
  user: one(users, {
    fields: [ingredients.userId],
    references: [users.id],
  }),
  recipeItems: many(recipeItems),
  inventoryLogs: many(inventoryLogs),
}));

export const recipesRelations = relations(recipes, ({ one, many }) => ({
  user: one(users, {
    fields: [recipes.userId],
    references: [users.id],
  }),
  items: many(recipeItems),
}));

export const recipeItemsRelations = relations(recipeItems, ({ one }) => ({
  recipe: one(recipes, {
    fields: [recipeItems.recipeId],
    references: [recipes.id],
  }),
  ingredient: one(ingredients, {
    fields: [recipeItems.ingredientId],
    references: [ingredients.id],
  }),
}));

export const inventoryLogsRelations = relations(inventoryLogs, ({ one }) => ({
  user: one(users, {
    fields: [inventoryLogs.userId],
    references: [users.id],
  }),
  ingredient: one(ingredients, {
    fields: [inventoryLogs.ingredientId],
    references: [ingredients.id],
  }),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Ingredient = typeof ingredients.$inferSelect;
export type NewIngredient = typeof ingredients.$inferInsert;

export type Recipe = typeof recipes.$inferSelect;
export type NewRecipe = typeof recipes.$inferInsert;

export type RecipeItem = typeof recipeItems.$inferSelect;
export type NewRecipeItem = typeof recipeItems.$inferInsert;

export type InventoryLog = typeof inventoryLogs.$inferSelect;
export type NewInventoryLog = typeof inventoryLogs.$inferInsert;

