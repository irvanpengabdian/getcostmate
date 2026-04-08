"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { addRecipeItemFormAction } from "@/app/(app)/recipes/[id]/actions";
import type { RecipeItemAddFormState } from "@/app/(app)/recipes/[id]/actions";
import { SubmitButton } from "@/components/app/submit-button";
import { FieldError } from "@/components/ui/field-error";

const label =
  "ml-1 text-xs font-bold uppercase tracking-wider text-[#74777f] dark:text-muted-foreground";
const input =
  "h-11 w-full rounded-xl border-0 bg-[#e1e3e4] px-3 text-sm font-medium text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:bg-white focus:ring-2 focus:ring-primary/20 dark:bg-muted dark:focus:bg-background";

type Opt = { id: string; name: string; baseUnit: string };

export function RecipeAddItemForm({
  recipeId,
  options,
}: {
  recipeId: string;
  options: Opt[];
}) {
  const router = useRouter();
  const [state, formAction] = useActionState(
    addRecipeItemFormAction,
    null as RecipeItemAddFormState | null,
  );

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  if (options.length === 0) return null;

  return (
    <form
      className="space-y-3 rounded-xl border border-dashed border-[#c4c6cf]/80 p-4"
      action={formAction}
    >
      <input type="hidden" name="recipeId" value={recipeId} />

      {state?.error ? <FieldError className="mb-1">{state.error}</FieldError> : null}
      {state?.ok ? (
        <p className="mb-1 text-sm font-medium text-emerald-800 dark:text-emerald-300">
          Bahan ditambahkan.
        </p>
      ) : null}

      <div className="space-y-2">
        <label className={label} htmlFor={`ing-${recipeId}`}>
          Tambah bahan
        </label>
        <select
          id={`ing-${recipeId}`}
          name="ingredientId"
          required
          className={input}
          defaultValue=""
        >
          <option value="" disabled>
            Pilih bahan…
          </option>
          {options.map((ing) => (
            <option key={ing.id} value={ing.id}>
              {ing.name} ({ing.baseUnit})
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className={label} htmlFor={`qty-${recipeId}`}>
            Qty
          </label>
          <input
            id={`qty-${recipeId}`}
            name="quantityUsed"
            required
            inputMode="decimal"
            placeholder="10"
            className={input}
          />
        </div>
        <div>
          <label className={label} htmlFor={`w-${recipeId}`}>
            Wastage
          </label>
          <input
            id={`w-${recipeId}`}
            name="wastageFactor"
            inputMode="decimal"
            placeholder="0"
            className={input}
            defaultValue="0"
          />
        </div>
      </div>
      <SubmitButton
        pendingText="Menambah..."
        className="w-full bg-gradient-to-br from-[#002045] to-[#1a365d] font-bold text-white"
      >
        Tambah ke resep
      </SubmitButton>
    </form>
  );
}
