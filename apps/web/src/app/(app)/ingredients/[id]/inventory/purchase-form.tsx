"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { SubmitButton } from "@/components/app/submit-button";

import {
  purchaseLogFormAction,
  type PurchaseLogFormState,
} from "./actions";

const label =
  "ml-1 text-xs font-bold uppercase tracking-wider text-[#74777f] dark:text-muted-foreground";
const input =
  "h-12 w-full rounded-xl border-0 bg-[#e1e3e4] px-4 text-sm font-medium text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:bg-white focus:ring-2 focus:ring-primary/20 dark:bg-muted dark:focus:bg-background";

type Props = {
  ingredientId: string;
  purchaseUnit: string;
};

export function InventoryPurchaseForm({ ingredientId, purchaseUnit }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction] = useActionState(
    purchaseLogFormAction,
    null as PurchaseLogFormState | null,
  );

  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <input type="hidden" name="ingredientId" value={ingredientId} />

      {state?.error ? (
        <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </p>
      ) : null}

      {state?.ok ? (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          Pembelian tersimpan. Stok naik; harga per satuan dasar memakai
          rata-rata bergerak. HPP resep terkait disegarkan.
        </p>
      ) : null}

      <div className="space-y-2">
        <label className={label} htmlFor="vendorName">
          Vendor (opsional)
        </label>
        <input
          id="vendorName"
          name="vendorName"
          className={input}
          placeholder="Nama supplier"
          autoComplete="off"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className={label} htmlFor="quantity">
            Jumlah ({purchaseUnit})
          </label>
          <input
            id="quantity"
            name="quantity"
            required
            inputMode="decimal"
            className={input}
            placeholder="10"
          />
        </div>
        <div className="space-y-2">
          <label className={label} htmlFor="priceAtPurchase">
            Harga / {purchaseUnit} (Rp)
          </label>
          <input
            id="priceAtPurchase"
            name="priceAtPurchase"
            required
            inputMode="decimal"
            className={input}
            placeholder="55000"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className={label} htmlFor="purchasedAt">
          Tanggal & jam (opsional)
        </label>
        <input
          id="purchasedAt"
          name="purchasedAt"
          type="datetime-local"
          className={input}
        />
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Sistem menambah stok = jumlah × konversi ke satuan dasar, dan mengatur
        harga per satuan dasar = harga per {purchaseUnit} ÷ konversi (harga
        terakhir dipakai).
      </p>

      <SubmitButton
        pendingText="Menyimpan..."
        className="h-12 w-full rounded-xl bg-gradient-to-br from-[#002045] to-[#1a365d] font-bold text-white shadow-lg"
      >
        Simpan pembelian
      </SubmitButton>
    </form>
  );
}
