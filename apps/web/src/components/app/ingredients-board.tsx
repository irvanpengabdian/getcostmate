"use client";

import { Calculator, Plus, X } from "lucide-react";
import { useState } from "react";

import { createIngredient } from "@/app/(app)/ingredients/actions";
import { IngredientCard } from "@/components/app/ingredient-card";
import { SubmitButton } from "@/components/app/submit-button";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Ingredient } from "@/db/schema";
import { formatIdr } from "@/lib/format/currency";

const fieldLabel =
  "ml-1 text-xs font-bold uppercase tracking-wider text-[#74777f] dark:text-muted-foreground";

const fieldInput =
  "h-12 w-full rounded-xl border-0 bg-[#e1e3e4] px-4 text-sm font-medium text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:bg-white focus:ring-2 focus:ring-primary/20 dark:bg-muted dark:focus:bg-background";

type Props = {
  items: Ingredient[];
  deleteIngredient: (id: string) => Promise<void>;
};

export function IngredientsBoard({ items, deleteIngredient }: Props) {
  const [open, setOpen] = useState(false);
  const [pricePreview, setPricePreview] = useState("0");
  const [baseUnitPreview, setBaseUnitPreview] = useState("g");

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((it, index) => (
          <IngredientCard
            key={it.id}
            ingredient={it}
            index={index}
            deleteAction={deleteIngredient.bind(null, it.id)}
          />
        ))}

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex min-h-[280px] flex-col items-center justify-center gap-5 rounded-xl bg-white p-8 shadow-[0_8px_24px_rgba(25,28,29,0.06)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(25,28,29,0.09)] dark:bg-card"
          aria-label="Buka form tambah bahan"
        >
          <div className="flex size-16 items-center justify-center rounded-2xl bg-[#f2f4f6] text-[#002045]/35 transition-colors duration-300 group-hover:bg-[#d6e3ff]/60 group-hover:text-[#002045]/70 dark:bg-muted dark:group-hover:bg-muted/80">
            <Plus className="size-9" strokeWidth={1.25} aria-hidden />
          </div>
          <p className="text-center font-[var(--font-heading)] text-sm font-bold text-muted-foreground transition-colors group-hover:text-[#002045] dark:group-hover:text-foreground">
            Tambah bahan baru
          </p>
        </button>
      </div>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-24 right-6 z-40 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#002045] to-[#1a365d] text-white shadow-[0_8px_24px_rgba(0,32,69,0.3)] transition-transform duration-200 active:scale-90"
        aria-label="Tambah bahan baru"
      >
        <Plus className="h-8 w-8" strokeWidth={2} />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          overlayClassName="z-[60] bg-[#002045]/20 backdrop-blur-sm supports-[backdrop-filter]:backdrop-blur-sm"
          className="fixed inset-x-0 bottom-0 top-auto z-[61] max-h-[90dvh] w-full max-w-lg translate-x-0 translate-y-0 gap-0 overflow-hidden rounded-t-3xl border border-x border-t border-white/20 bg-white p-0 text-foreground shadow-2xl ring-0 sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl dark:border-border/40 dark:bg-card"
        >
          <div className="flex items-center justify-between border-b border-[#e1e3e4] p-6 dark:border-border">
            <DialogTitle className="font-[var(--font-heading)] text-xl font-bold text-primary">
              Tambah Bahan Baru
            </DialogTitle>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="h-8 w-8 rounded-full text-muted-foreground hover:bg-[#e7e8e9]"
              onClick={() => setOpen(false)}
              aria-label="Tutup"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <form
            className="max-h-[calc(90dvh-5rem)] space-y-5 overflow-y-auto p-6"
            action={async (formData) => {
              await createIngredient(formData);
              setOpen(false);
              setPricePreview("0");
              setBaseUnitPreview("g");
            }}
          >
            <div className="space-y-2">
              <label className={fieldLabel} htmlFor="ing-name">
                Nama Bahan
              </label>
              <input
                id="ing-name"
                name="name"
                required
                className={fieldInput}
                placeholder="contoh: Garam Industri"
                autoComplete="off"
              />
            </div>

            <div className="space-y-2">
              <label className={fieldLabel} htmlFor="ing-desc">
                Deskripsi (opsional)
              </label>
              <input
                id="ing-desc"
                name="description"
                className={fieldInput}
                placeholder="contoh: Toraja G3"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className={fieldLabel} htmlFor="ing-purchase-unit">
                  Purchase unit
                </label>
                <input
                  id="ing-purchase-unit"
                  name="purchaseUnit"
                  required
                  defaultValue="kg"
                  className={fieldInput}
                  placeholder="Sak 50kg"
                />
              </div>
              <div className="space-y-2">
                <label className={fieldLabel} htmlFor="ing-base-unit">
                  Base unit
                </label>
                <input
                  id="ing-base-unit"
                  name="baseUnit"
                  required
                  defaultValue="g"
                  className={fieldInput}
                  placeholder="gram"
                  onChange={(e) => setBaseUnitPreview(e.target.value || "g")}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className={fieldLabel} htmlFor="ing-rate">
                  Konversi (beli → base)
                </label>
                <input
                  id="ing-rate"
                  name="conversionRate"
                  required
                  inputMode="decimal"
                  defaultValue="1000"
                  className={fieldInput}
                  placeholder="1000"
                />
              </div>
              <div className="space-y-2">
                <label className={fieldLabel} htmlFor="ing-price">
                  Harga per base (Rp)
                </label>
                <input
                  id="ing-price"
                  name="currentPricePerBaseUnit"
                  required
                  inputMode="decimal"
                  defaultValue="0"
                  className={`${fieldInput} font-bold text-secondary`}
                  placeholder="500"
                  onChange={(e) => setPricePreview(e.target.value || "0")}
                />
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-primary/10 bg-primary/5 p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Calculator className="h-6 w-6" aria-hidden />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary/70">
                  Estimasi biaya
                </p>
                <p className="text-lg font-bold text-primary">
                  1 {baseUnitPreview || "base"} ={" "}
                  <span className="text-secondary">
                    {formatIdr(Number(pricePreview) || 0)}
                  </span>
                </p>
              </div>
            </div>

            <SubmitButton
              pendingText="Menyimpan..."
              className="h-14 w-full rounded-xl bg-gradient-to-br from-primary to-[#1a365d] text-base font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-transform active:scale-[0.97]"
            >
              Simpan Bahan
            </SubmitButton>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
