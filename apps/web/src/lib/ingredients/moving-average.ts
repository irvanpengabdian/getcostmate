/**
 * Harga per satuan dasar setelah pembelian: **weighted moving average**
 * (nilai stok lama + nilai batch masuk) / (qty stok lama + qty masuk).
 *
 * Stok lama untuk perhitungan dibatasi ≥ 0 agar data korup tidak merusak rata-rata.
 */
export function nextMovingAveragePricePerBaseUnit(input: {
  stockBeforeBase: number;
  currentAvgPricePerBase: number;
  qtyIncomingBase: number;
  incomingPricePerBase: number;
}): number {
  const { qtyIncomingBase } = input;
  let stockBase = Number(input.stockBeforeBase);
  let avg = Number(input.currentAvgPricePerBase);
  let incoming = Number(input.incomingPricePerBase);

  if (!Number.isFinite(stockBase)) stockBase = 0;
  if (!Number.isFinite(avg)) avg = 0;
  if (!Number.isFinite(incoming)) incoming = 0;
  if (!Number.isFinite(qtyIncomingBase) || qtyIncomingBase <= 0) {
    return incoming || avg;
  }

  const stockForWac = Math.max(0, stockBase);
  const denom = stockForWac + qtyIncomingBase;
  if (denom <= 0) return incoming;

  const numer = stockForWac * avg + qtyIncomingBase * incoming;
  return numer / denom;
}
