/**
 * FR-06: estimasi berapa porsi menu bisa diproduksi dari stok bahan saat ini.
 *
 * `quantity_used` + `wastage_factor` mengacu pada satu **batch** sebesar `yieldPortions` porsi.
 * Konsumsi bahan efektif per batch (satuan dasar) = `quantity_used × (1 + wastage_factor)`.
 * Per porsi: dibagi `yieldPortions`. Porsi maks = min_i floor(stok_i / konsumsi_per_porsi_i).
 */

export type ProductionEstimateRow = {
  ingredientId: string;
  name: string;
  baseUnit: string;
  stock: number;
  qtyPerPortion: number;
  maxPortions: number;
};

export type ProductionEstimate = {
  maxPortions: number;
  /** Bahan yang membatasi (porsi minimum). */
  limiting:
    | {
        ingredientId: string;
        name: string;
        baseUnit: string;
        maxPortions: number;
      }
    | null;
  perIngredient: ProductionEstimateRow[];
};

function num(v: string | null): number {
  if (v == null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

type ItemInput = {
  quantityUsed: string | null;
  wastageFactor: string | null;
  ingredient: {
    id: string;
    name: string;
    baseUnit: string;
    currentStockInBaseUnit: string | null;
  };
};

export function estimateMaxPortionsFromStock(
  yieldPortionsRaw: number,
  items: ItemInput[],
): ProductionEstimate {
  const yieldN = Math.max(1, Math.floor(yieldPortionsRaw) || 1);

  if (items.length === 0) {
    return { maxPortions: 0, limiting: null, perIngredient: [] };
  }

  const perIngredient: ProductionEstimateRow[] = [];
  let minP = Number.POSITIVE_INFINITY;
  let limiting: ProductionEstimate["limiting"] = null;

  for (const row of items) {
    const q = num(row.quantityUsed);
    const w = num(row.wastageFactor);
    const stock = Math.max(0, num(row.ingredient.currentStockInBaseUnit));
    const effectiveForBatch = q * (1 + w);
    const qtyPerPortion = effectiveForBatch / yieldN;

    let maxForThis: number;
    if (qtyPerPortion <= 0 || !Number.isFinite(qtyPerPortion)) {
      maxForThis = Number.POSITIVE_INFINITY;
    } else {
      maxForThis = Math.floor(stock / qtyPerPortion);
    }

    const rowOut: ProductionEstimateRow = {
      ingredientId: row.ingredient.id,
      name: row.ingredient.name,
      baseUnit: row.ingredient.baseUnit,
      stock,
      qtyPerPortion: Number.isFinite(qtyPerPortion) ? qtyPerPortion : 0,
      maxPortions: Number.isFinite(maxForThis) ? maxForThis : 0,
    };
    perIngredient.push(rowOut);

    if (Number.isFinite(maxForThis) && maxForThis < minP) {
      minP = maxForThis;
      limiting = {
        ingredientId: row.ingredient.id,
        name: row.ingredient.name,
        baseUnit: row.ingredient.baseUnit,
        maxPortions: maxForThis,
      };
    }
  }

  const maxPortions =
    minP === Number.POSITIVE_INFINITY ? 0 : Math.max(0, Math.floor(minP));

  return {
    maxPortions,
    limiting,
    perIngredient,
  };
}
