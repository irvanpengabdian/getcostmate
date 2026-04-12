import type { InventoryLog } from "@/db/schema";
import { formatIdr } from "@/lib/format/currency";
import { groupPurchaseLedgerByDay } from "@/lib/inventory/purchase-ledger-grouping";

const ROW_DIVIDER = "border-b border-[rgba(25,28,29,0.1)] dark:border-white/10";

export type InventoryLogListProps = {
  logs: InventoryLog[];
  baseUnit: string;
  purchaseUnit: string;
};

function num(v: string | null): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function formatTimeJakarta(d: Date): string {
  return d.toLocaleTimeString("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function IngredientLedgerRow({
  log,
  baseUnit,
  purchaseUnit,
}: {
  log: InventoryLog;
  baseUnit: string;
  purchaseUnit: string;
}) {
  const qtyP = num(log.quantity);
  const qtyB = num(log.quantityInBaseUnit);
  const unitPrice = num(log.priceAtPurchase);
  const subtotal = qtyP * unitPrice;
  const isPurchase = log.logType === "purchase";
  const qtyPrefix = isPurchase ? "+" : "";

  return (
    <li className={`${ROW_DIVIDER} px-3 py-3 last:border-b-0 sm:px-4`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">
            {formatTimeJakarta(log.purchasedAt)}
            {log.vendorName?.trim() ? (
              <>
                <span className="mx-1 text-muted-foreground/50">·</span>
                <span className="font-medium text-foreground/90">
                  {log.vendorName.trim()}
                </span>
              </>
            ) : null}
          </p>
          {!isPurchase ? (
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-200">
              Penyesuaian stok
            </p>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-col items-stretch gap-1 sm:items-end">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 sm:justify-end">
            <span
              className={`font-[var(--font-heading)] text-sm font-extrabold tabular-nums sm:text-base ${
                isPurchase ? "text-[#0a6c44]" : "text-amber-800 dark:text-amber-200"
              }`}
            >
              {qtyPrefix}
              {qtyP.toLocaleString("id-ID", { maximumFractionDigits: 4 })} {purchaseUnit}
            </span>
            <span className="text-xs text-muted-foreground">×</span>
            <span className="font-[var(--font-heading)] text-sm font-extrabold tabular-nums text-[#002045] dark:text-foreground">
              {formatIdr(unitPrice)}
            </span>
            <span className="text-xs text-muted-foreground">/ {purchaseUnit}</span>
          </div>
          <div className="flex items-baseline justify-between gap-3 sm:justify-end">
            <span className="text-[10px] font-medium text-muted-foreground sm:mr-2">
              Subtotal
            </span>
            <span className="font-[var(--font-heading)] text-base font-extrabold tabular-nums text-primary">
              {formatIdr(subtotal)}
            </span>
          </div>
          {isPurchase && qtyB > 0 ? (
            <p className="text-[10px] text-muted-foreground sm:text-right">
              +{qtyB.toLocaleString("id-ID", { maximumFractionDigits: 4 })} {baseUnit}{" "}
              ke stok dasar
            </p>
          ) : null}
        </div>
      </div>
    </li>
  );
}

export function InventoryLogList({ logs, baseUnit, purchaseUnit }: InventoryLogListProps) {
  if (logs.length === 0) {
    return (
      <p className="rounded-xl bg-[#eceef0] px-4 py-8 text-center text-sm text-muted-foreground dark:bg-muted/40">
        Belum ada pembelian. Catat pembelian pertama di atas.
      </p>
    );
  }

  const groups = groupPurchaseLedgerByDay(logs);

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-[0_8px_24px_rgba(25,28,29,0.06)] dark:bg-card">
      {groups.map((group) => (
        <section
          key={group.dayKey}
          className="border-b border-[rgba(25,28,29,0.08)] last:border-b-0 dark:border-white/10"
        >
          <h3 className="sticky top-14 z-20 border-b border-[rgba(25,28,29,0.1)] bg-white/95 px-3 py-2 text-xs font-extrabold uppercase tracking-wide text-[#002045] backdrop-blur-sm dark:border-white/10 dark:bg-card/95 dark:text-foreground sm:px-4">
            {group.label}
          </h3>
          <ul>
            {group.items.map((log) => (
              <IngredientLedgerRow
                key={log.id}
                log={log}
                baseUnit={baseUnit}
                purchaseUnit={purchaseUnit}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
