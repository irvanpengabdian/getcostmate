import { SubmitButton } from "@/components/app/submit-button";

const inputClass =
  "w-full rounded-xl border-0 bg-[#e1e3e4] px-4 py-3 text-sm font-medium text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:bg-white focus:ring-0 focus:border-b-2 focus:border-primary dark:bg-muted";

type IngredientDefaults = {
  name?: string;
  description?: string | null;
  baseUnit?: string;
  purchaseUnit?: string;
  conversionRate?: string;
  currentPricePerBaseUnit?: string;
};

export function IngredientForm({
  title,
  submitLabel,
  action,
  defaults,
}: {
  title: string;
  submitLabel: string;
  action: (formData: FormData) => Promise<void>;
  defaults?: IngredientDefaults;
}) {
  return (
    <form
      className="rounded-xl border border-white/20 bg-white p-6 shadow-[0_8px_24px_rgba(25,28,29,0.04)] dark:border-border/40 dark:bg-card"
      action={action}
    >
      <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-primary">
        {title}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Isi detail bahan dan konversi satuan untuk perhitungan HPP.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-5">
        <div className="space-y-1">
          <label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Nama bahan
          </label>
          <input
            name="name"
            required
            defaultValue={defaults?.name ?? ""}
            className={inputClass}
            placeholder="contoh: Biji Kopi Arabika"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Deskripsi (opsional)
          </label>
          <input
            name="description"
            defaultValue={defaults?.description ?? ""}
            className={inputClass}
            placeholder="contoh: Toraja G3"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Base unit
            </label>
            <input
              name="baseUnit"
              required
              defaultValue={defaults?.baseUnit ?? "g"}
              className={inputClass}
              placeholder="g / ml / pcs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Purchase unit
            </label>
            <input
              name="purchaseUnit"
              required
              defaultValue={defaults?.purchaseUnit ?? "kg"}
              className={inputClass}
              placeholder="kg / liter / pack"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Konversi (beli → base)
            </label>
            <input
              name="conversionRate"
              required
              inputMode="decimal"
              defaultValue={defaults?.conversionRate ?? "1000"}
              className={inputClass}
              placeholder="contoh: 1000 (1kg = 1000g)"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Harga per base unit (Rp)
            </label>
            <input
              name="currentPricePerBaseUnit"
              required
              inputMode="decimal"
              defaultValue={defaults?.currentPricePerBaseUnit ?? "0"}
              className={inputClass}
              placeholder="contoh: 185"
            />
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-end gap-3">
        <SubmitButton pendingText="Menyimpan...">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
