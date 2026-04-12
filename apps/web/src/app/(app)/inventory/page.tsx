import Link from "next/link";
import { ClipboardList } from "lucide-react";

import { GlobalPurchaseLedger } from "@/components/app/purchases/global-purchase-ledger";
import { TopAppBar } from "@/components/app/top-app-bar";
import { listRecentInventoryLogsForUser } from "@/lib/inventory/queries";

export default async function InventoryPage() {
  const logs = await listRecentInventoryLogsForUser(100);

  return (
    <>
      <TopAppBar title="Inventory" />
      <main className="mx-auto w-full max-w-3xl bg-[#f3f4f5] px-4 pb-32 pt-8 dark:bg-background sm:px-6">
        <section className="mb-8">
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Ringkasan
          </p>
          <h2 className="font-[var(--font-heading)] text-2xl font-extrabold tracking-tight text-primary">
            Riwayat pembelian
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Buku besar pembelian (vendor, tanggal, qty, harga, subtotal). Untuk input
            baru, buka bahan dari{" "}
            <Link
              href="/ingredients"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              Manajemen bahan
            </Link>{" "}
            lalu <span className="font-semibold text-foreground/90">Pembelian</span>.
          </p>
        </section>

        {logs.length === 0 ? (
          <div className="rounded-xl bg-white p-12 text-center shadow-[0_8px_24px_rgba(25,28,29,0.06)] dark:bg-card">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-[#f2f4f6] text-muted-foreground dark:bg-muted">
              <ClipboardList className="size-8" strokeWidth={1.5} aria-hidden />
            </div>
            <p className="text-sm text-muted-foreground">
              Belum ada log pembelian. Catat dari kartu bahan → Pembelian.
            </p>
          </div>
        ) : (
          <GlobalPurchaseLedger logs={logs} />
        )}
      </main>
    </>
  );
}
