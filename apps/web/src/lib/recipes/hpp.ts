/** HPP satu baris BOM: qty (satuan dasar) × harga/base × (1 + wastage). */
export function lineItemHpp(
  quantityUsed: number,
  pricePerBaseUnit: number,
  wastageFactor: number,
): number {
  const q = Number.isFinite(quantityUsed) ? quantityUsed : 0;
  const p = Number.isFinite(pricePerBaseUnit) ? pricePerBaseUnit : 0;
  const w = Number.isFinite(wastageFactor) ? wastageFactor : 0;
  return q * p * (1 + w);
}
