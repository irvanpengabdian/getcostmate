"use client";

import { ChevronDown, Info } from "lucide-react";

/**
 * Collapsible explanation — WMA + stok (Digital Architect, hemat vertikal).
 */
export function PurchaseFormInfo() {
  return (
    <details className="group rounded-xl bg-[#f2f4f6]/90 dark:bg-muted/30 [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-left text-sm text-muted-foreground transition-colors hover:text-foreground">
        <Info className="size-4 shrink-0 text-[#0a6c44]" aria-hidden />
        <span className="font-medium">Cara sistem menghitung stok &amp; harga</span>
        <ChevronDown className="ml-auto size-4 shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-[rgba(25,28,29,0.1)] px-3 pb-3 pt-2 text-xs leading-relaxed text-muted-foreground dark:border-white/10">
        <p>
          Stok bertambah = <strong className="font-semibold text-foreground">jumlah beli × konversi</strong>{" "}
          ke satuan dasar. Harga per satuan dasar memakai{" "}
          <strong className="font-semibold text-foreground">
            weighted moving average
          </strong>
          : (nilai stok lama + nilai batch baru) ÷ (qty dasar lama + qty dasar
          masuk). Harga per satuan beli ke dasar = harga per unit beli ÷ konversi.
          Resep yang memakai bahan ini dihitung ulang otomatis.
        </p>
      </div>
    </details>
  );
}
