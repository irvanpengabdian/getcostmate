import { z } from "zod";

const optionalCoverImageUrl = z.preprocess(
  (val) => {
    if (val == null || val === "") return undefined;
    const s = String(val).trim();
    return s === "" ? undefined : s;
  },
  z.string().url().max(2048).optional(),
);

export const recipeCreateSchema = z.object({
  productName: z.string().trim().min(1).max(160),
  category: z.string().trim().max(64).optional().or(z.literal("")),
  sellingPrice: z.coerce.number().min(0).finite().max(1e15),
  yieldPortions: z.coerce.number().int().positive().max(1_000_000),
  coverImageUrl: optionalCoverImageUrl,
});

export const recipeMetaUpdateSchema = recipeCreateSchema;

export const recipeItemUpsertSchema = z.object({
  ingredientId: z.string().uuid(),
  quantityUsed: z.coerce.number().positive().finite().max(1e12),
  wastageFactor: z.coerce.number().min(0).finite().max(100),
});

export const recipeItemUpdateSchema = z.object({
  quantityUsed: z.coerce.number().positive().finite().max(1e12),
  wastageFactor: z.coerce.number().min(0).finite().max(100),
});
