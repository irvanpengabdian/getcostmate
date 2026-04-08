import type { InventoryLog } from "@/db/schema";
import { formatIdr } from "@/lib/format/currency";

function formatWhen(d: Date): string {
  return d.toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function InventoryLogList({
  logs,
  baseUnit,
  purchaseUnit,
}: {
  logs: InventoryLog[];
  baseUnit: string;
  purchaseUnit: string;
}) {
  if (logs.length === 0) {
    return (
      <p className="rounded-xl bg-[#f3f4f5] p-6 text-center text-sm text-muted-foreground dark:bg-muted/50">
        Belum ada pembelian. Catat pembelian pertama di atas.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {logs.map((log) => {
        const qtyP = Number(log.quantity);
        const qtyB = Number(log.quantityInBaseUnit);
        const unitPrice = Number(log.priceAtPurchase);
        return (
          <li
            key={log.id}
            className="rounded-xl border border-[#c4c6cf]/15 bg-white p-4 dark:border-border/40 dark:bg-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">
                  {formatWhen(log.purchasedAt)}
                </p>
                {log.vendorName ? (
                  <p className="mt-1 font-medium text-foreground">{log.vendorName}</p>
                ) : null}
                <p className="mt-2 text-sm text-muted-foreground">
                  {qtyP.toLocaleString("id-ID", { maximumFractionDigits: 4 })}{" "}
                  {purchaseUnit} × {formatIdr(unitPrice)} / {purchaseUnit}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  +{qtyB.toLocaleString("id-ID", { maximumFractionDigits: 4 })}{" "}
                  {baseUnit} stok
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
