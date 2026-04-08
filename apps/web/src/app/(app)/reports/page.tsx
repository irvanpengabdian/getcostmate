import {
  ArrowLeft,
  FileSpreadsheet,
  Info,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";

import { TopAppBar } from "@/components/app/top-app-bar";

export default function ReportsPage() {
  return (
    <>
      <TopAppBar title="Laporan" />
      <main className="mx-auto w-full max-w-lg px-6 pb-32 pt-6">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Kembali
        </Link>

        <h1 className="mb-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-primary">
          Export laporan
        </h1>
        <p className="mb-8 text-sm leading-relaxed text-muted-foreground">
          Unduh data dalam format <strong>CSV</strong> (buka di Excel atau
          Google Sheets). File memakai pemisah koma dan encoding UTF-8.
        </p>

        <div className="mb-6 flex gap-3 rounded-xl bg-[#d6e3ff]/40 p-4 dark:bg-primary/10">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-primary"
            strokeWidth={2}
            aria-hidden
          />
          <p className="text-xs leading-relaxed text-muted-foreground">
            PDF / XLSX terstruktur bisa ditambahkan di fase berikutnya. Untuk
            MVP, CSV memenuhi kebutuhan arsip dan analisis manual.
          </p>
        </div>

        <ul className="space-y-4">
          <li>
            <a
              href="/api/reports/recipes"
              className="flex items-center gap-4 rounded-xl border border-[#c4c6cf]/15 bg-white p-5 shadow-[0_8px_24px_rgba(25,28,29,0.04)] transition-shadow hover:shadow-md dark:border-border/40 dark:bg-card"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#9ff5c1]/40 text-[#0a6c44] dark:bg-emerald-950/40 dark:text-emerald-300">
                <UtensilsCrossed className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-[family-name:var(--font-heading)] font-bold text-primary">
                  Resep & HPP
                </p>
                <p className="text-xs text-muted-foreground">
                  Nama, kategori, harga jual, total HPP, porsi, HPP/porsi,
                  margin bruto %, URL foto
                </p>
              </div>
              <FileSpreadsheet
                className="h-5 w-5 shrink-0 text-muted-foreground"
                aria-hidden
              />
            </a>
          </li>
          <li>
            <a
              href="/api/reports/ingredients"
              className="flex items-center gap-4 rounded-xl border border-[#c4c6cf]/15 bg-white p-5 shadow-[0_8px_24px_rgba(25,28,29,0.04)] transition-shadow hover:shadow-md dark:border-border/40 dark:bg-card"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#d6e3ff] text-[#002045]">
                <FileSpreadsheet className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-[family-name:var(--font-heading)] font-bold text-primary">
                  Bahan baku
                </p>
                <p className="text-xs text-muted-foreground">
                  Nama, satuan, konversi, harga per satuan dasar (moving
                  average), stok, deskripsi
                </p>
              </div>
              <FileSpreadsheet
                className="h-5 w-5 shrink-0 text-muted-foreground"
                aria-hidden
              />
            </a>
          </li>
        </ul>
      </main>
    </>
  );
}
