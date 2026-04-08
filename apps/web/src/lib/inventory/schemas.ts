import { z } from "zod";

/** Harga per satuan beli (purchase unit), qty dalam satuan beli. */
export const purchaseLogCreateSchema = z.object({
  vendorName: z.string().trim().max(160).optional().or(z.literal("")),
  quantity: z.coerce.number().positive("Jumlah harus lebih dari 0").finite().max(1e12),
  priceAtPurchase: z.coerce
    .number()
    .min(0, "Harga tidak boleh negatif")
    .finite()
    .max(1e15),
  purchasedAt: z.string().trim().optional().or(z.literal("")),
});
