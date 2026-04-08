import Link from "next/link";
import { ClipboardList } from "lucide-react";

import { TopAppBar } from "@/components/app/top-app-bar";
import { formatIdr } from "@/lib/format/currency";
import { listRecentInventoryLogsForUser } from "@/lib/inventory/queries";

function formatWhen(d: Date): string {
  return d.toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function InventoryPage() {
  const logs = await listRecentInventoryLogsForUser(50);

  return (
    <>
      <TopAppBar title="Inventory" />
      <main className="mx-auto w-full max-w-2xl px-6 pb-32 pt-8">
        <section className="mb-8">
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Ringkasan
          </p>
          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-primary">
            Riwayat pembelian
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Semua pembelian bahan. Untuk mencatat stok baru, buka bahan dari{" "}
            <Link href="/ingredients" className="font-medium text-primary underline-offset-4 hover:underline">
              Manajemen Bahan
            </Link>{" "}
            lalu <span className="font-medium">Pembelian</span>.
          </p>
        </section>

        {logs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#c4c6cf]/80 bg-white p-10 text-center dark:bg-card">
            <ClipboardList className="mx-auto mb-3 h-10 w-10 text-muted-foreground" aria-hidden />
            <p className="text-sm text-muted-foreground">
              Belum ada log pembelian. Catat dari kartu bahan → Pembelian.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {logs.map((log) => {
              const ing = log.ingredient;
              const qtyP = Number(log.quantity);
              const price = Number(log.priceAtPurchase);
              return (
                <li
                  key={log.id}
                  className="flex flex-col gap-2 rounded-xl border border-[#c4c6cf]/15 bg-white p-4 dark:border-border/40 dark:bg-card sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/ingredients/${ing.id}/inventory`}
                      className="font-[family-name:var(--font-heading)] font-bold text-primary hover:underline"
                    >
                      {ing.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{formatWhen(log.purchasedAt)}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {qtyP.toLocaleString("id-ID", { maximumFractionDigits: 4 })}{" "}
                      {ing.purchaseUnit} × {formatIdr(price)} / {ing.purchaseUnit}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </>
  );
}
