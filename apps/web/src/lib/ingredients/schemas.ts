import { z } from "zod";

export const baseUnitSchema = z
  .string()
  .trim()
  .min(1)
  .max(32)
  .toLowerCase();

export const ingredientUpsertSchema = z.object({
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  baseUnit: baseUnitSchema,
  purchaseUnit: z.string().trim().min(1).max(32).toLowerCase(),
  conversionRate: z.coerce.number().positive().finite().max(1e9),
  currentPricePerBaseUnit: z.coerce.number().min(0).finite().max(1e12),
});

