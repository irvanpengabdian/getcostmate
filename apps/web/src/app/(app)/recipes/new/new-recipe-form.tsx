"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { RecipeCoverDropzone } from "@/components/app/recipes/recipe-cover-dropzone";
import { SubmitButton } from "@/components/app/submit-button";

import { createRecipe } from "../actions";

const label =
  "ml-1 text-xs font-bold uppercase tracking-wider text-[#74777f] dark:text-muted-foreground";
const input =
  "h-12 w-full rounded-xl border-0 bg-[#e1e3e4] px-4 text-sm font-medium text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:bg-white focus:ring-2 focus:ring-primary/20 dark:bg-muted dark:focus:bg-background";

export function NewRecipeForm() {
  return (
    <>
      <Link
        href="/recipes"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Kembali
      </Link>

      <h1 className="mb-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-primary">
        Buat resep
      </h1>
      <p className="mb-8 text-sm text-muted-foreground">
        Tambahkan foto produk (opsional), lalu isi nama dan harga jual. Anda
        akan menambahkan bahan (BOM) di langkah berikutnya.
      </p>

      <form className="space-y-5" action={createRecipe}>
        <RecipeCoverDropzone />

        <div className="space-y-2">
          <label className={label} htmlFor="productName">
            Nama produk
          </label>
          <input
            id="productName"
            name="productName"
            required
            className={input}
            placeholder="contoh: Es Kopi Susu Aren"
            autoComplete="off"
          />
        </div>

        <div className="space-y-2">
          <label className={label} htmlFor="category">
            Kategori (opsional)
          </label>
          <input
            id="category"
            name="category"
            className={input}
            placeholder="Minuman"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className={label} htmlFor="sellingPrice">
              Harga jual (Rp)
            </label>
            <input
              id="sellingPrice"
              name="sellingPrice"
              required
              inputMode="decimal"
              className={input}
              placeholder="25000"
              defaultValue="0"
            />
          </div>
          <div className="space-y-2">
            <label className={label} htmlFor="yieldPortions">
              Porsi / yield
            </label>
            <input
              id="yieldPortions"
              name="yieldPortions"
              required
              inputMode="numeric"
              className={input}
              placeholder="1"
              defaultValue="1"
            />
          </div>
        </div>

        <SubmitButton
          pendingText="Menyimpan..."
          className="mt-4 h-12 w-full rounded-xl bg-gradient-to-br from-[#002045] to-[#1a365d] font-bold text-white shadow-lg"
        >
          Lanjut ke BOM
        </SubmitButton>
      </form>
    </>
  );
}
