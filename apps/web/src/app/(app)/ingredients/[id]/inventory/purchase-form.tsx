"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { PurchaseFormInfo } from "@/components/app/purchases/purchase-form-info";
import { SubmitButton } from "@/components/app/submit-button";

import {
  purchaseLogFormAction,
  type PurchaseLogFormState,
} from "./actions";

const label = "ml-0.5 text-xs font-medium text-muted-foreground";
const input =
  "h-12 w-full rounded-xl bg-[#eceef0] px-4 text-sm font-medium text-foreground outline-none transition-[background,box-shadow] placeholder:text-muted-foreground focus:bg-white focus:shadow-[0_8px_24px_rgba(25,28,29,0.06)] dark:bg-muted dark:focus:bg-background";

export type InventoryPurchaseFormProps = {
  ingredientId: string;
  purchaseUnit: string;
};

export function InventoryPurchaseForm({
  ingredientId,
  purchaseUnit,
}: InventoryPurchaseFormProps) {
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
    <form ref={formRef} action={formAction} className="space-y-5">
      <input type="hidden" name="ingredientId" value={ingredientId} />

      {state?.error ? (
        <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </p>
      ) : null}

      {state?.ok ? (
        <p className="rounded-xl bg-[#e8f5ee] px-4 py-3 text-sm font-medium text-[#0a4329] dark:bg-emerald-950/30 dark:text-emerald-200">
          Pembelian tersimpan. Stok naik; harga per satuan dasar memakai
          rata-rata bergerak terbobot. HPP resep terkait disegarkan.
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            Harga per {purchaseUnit} (Rp)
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

      <PurchaseFormInfo />

      <SubmitButton
        pendingText="Menyimpan..."
        className="h-12 w-full rounded-xl bg-gradient-to-br from-[#1a365d] to-[#002045] font-[var(--font-heading)] text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(0,32,69,0.22)] transition-[transform,opacity] active:scale-[0.98] hover:opacity-95"
      >
        Simpan pembelian
      </SubmitButton>
    </form>
  );
}
