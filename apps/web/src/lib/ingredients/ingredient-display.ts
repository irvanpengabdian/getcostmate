import type { Ingredient } from "@/db/schema";

/** Display-only taxonomy (schema has no category column). */
export type IngredientDisplayCategory =
  | "Protein"
  | "Dairy"
  | "Dry goods"
  | "Produce"
  | "Beverage"
  | "Oil & seasoning"
  | "Other";

const RULES: { re: RegExp; category: IngredientDisplayCategory }[] = [
  { re: /ayam|ikan|salmon|daging|telur|fillet|protein/i, category: "Protein" },
  { re: /susu|cream|dairy|mentega|butter|keju/i, category: "Dairy" },
  { re: /beras|tepung|mie|gula|garam|teh|kopi|bubuk|terigu|celup|matcha/i, category: "Dry goods" },
  { re: /kentang|bawang|cabai|lemon|jeruk|selada|tomat|sayur|buah/i, category: "Produce" },
  { re: /sirup|soda|minuman|juice|es batu/i, category: "Beverage" },
  { re: /minyak|kecap|merica|bumbu|vinegar|cuka/i, category: "Oil & seasoning" },
];

export function inferIngredientCategory(
  ingredient: Pick<Ingredient, "name" | "description">,
): IngredientDisplayCategory {
  const text = `${ingredient.name} ${ingredient.description ?? ""}`.trim();
  for (const { re, category } of RULES) {
    if (re.test(text)) return category;
  }
  return "Other";
}

/** Hide generic seed placeholder copy from the card body. */
export function ingredientCardDescription(
  description: string | null | undefined,
): string | null {
  if (description == null || !description.trim()) return null;
  const t = description.trim().toLowerCase();
  if (t === "seed" || t.startsWith("seed:") || t.startsWith("seed ")) {
    return null;
  }
  return description.trim();
}

export function isLowStock(stockInBase: number): boolean {
  return stockInBase <= 0;
}
