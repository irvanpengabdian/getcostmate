import Link from "next/link";

import type { InventoryLog } from "@/db/schema";
import { formatIdr } from "@/lib/format/currency";
import { groupPurchaseLedgerByDay } from "@/lib/inventory/purchase-ledger-grouping";

const ROW_DIVIDER = "border-b border-[rgba(25,28,29,0.1)] dark:border-white/10";

type LogWithIngredient = InventoryLog & {
  ingredient: {
    id: string;
    name: string;
    baseUnit: string;
    purchaseUnit: string;
  };
};

export type GlobalPurchaseLedgerProps = {
  logs: LogWithIngredient[];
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

function GlobalLedgerRow({ log }: { log: LogWithIngredient }) {
  const ing = log.ingredient;
  const qtyP = num(log.quantity);
  const qtyB = num(log.quantityInBaseUnit);
  const unitPrice = num(log.priceAtPurchase);
  const subtotal = qtyP * unitPrice;
  const isPurchase = log.logType === "purchase";
  const qtyLabel = isPurchase
    ? `+${qtyP.toLocaleString("id-ID", { maximumFractionDigits: 4 })} ${ing.purchaseUnit}`
    : `${qtyP.toLocaleString("id-ID", { maximumFractionDigits: 4 })} ${ing.purchaseUnit}`;

  return (
    <li className={`${ROW_DIVIDER} px-4 py-3.5 last:border-b-0 sm:px-5`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <Link
              href={`/ingredients/${ing.id}/inventory`}
              className="font-[var(--font-heading)] text-sm font-bold text-primary hover:underline sm:text-base"
            >
              {ing.name}
            </Link>
            <span className="text-xs text-muted-foreground">
              {log.vendorName?.trim() ? (
                <>
                  <span className="font-medium text-foreground/80">{log.vendorName.trim()}</span>
                  <span className="mx-1 text-muted-foreground/60">·</span>
                </>
              ) : null}
              {formatTimeJakarta(log.purchasedAt)}
            </span>
          </div>
          {!isPurchase ? (
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-200">
              Penyesuaian stok
            </p>
          ) : null}
        </div>
        <div className="flex flex-col items-stretch gap-1 sm:min-w-[min(100%,18rem)] sm:items-end">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 sm:justify-end">
            <span
              className={`font-[var(--font-heading)] text-sm font-extrabold tabular-nums sm:text-base ${
                isPurchase ? "text-[#0a6c44]" : "text-amber-800 dark:text-amber-200"
              }`}
            >
              {qtyLabel}
            </span>
            <span className="text-xs text-muted-foreground">×</span>
            <span className="font-[var(--font-heading)] text-sm font-extrabold tabular-nums text-[#002045] dark:text-foreground">
              {formatIdr(unitPrice)}
            </span>
            <span className="hidden text-xs text-muted-foreground sm:inline">/ {ing.purchaseUnit}</span>
          </div>
          <div className="flex items-baseline justify-between gap-3 sm:justify-end">
            <span className="text-[10px] font-medium text-muted-foreground sm:mr-2">
              Subtotal
            </span>
            <span className="font-[var(--font-heading)] text-base font-extrabold tabular-nums text-primary sm:text-lg">
              {formatIdr(subtotal)}
            </span>
          </div>
          {isPurchase && qtyB > 0 ? (
            <p className="text-[10px] text-muted-foreground sm:text-right">
              +{qtyB.toLocaleString("id-ID", { maximumFractionDigits: 4 })}{" "}
              {ing.baseUnit} ke stok dasar
            </p>
          ) : null}
        </div>
      </div>
    </li>
  );
}

export function GlobalPurchaseLedger({ logs }: GlobalPurchaseLedgerProps) {
  const groups = groupPurchaseLedgerByDay(logs);

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-[0_8px_24px_rgba(25,28,29,0.06)] dark:bg-card">
      {groups.map((group) => (
        <section key={group.dayKey} className="border-b border-[rgba(25,28,29,0.08)] last:border-b-0 dark:border-white/10">
          <h3 className="sticky top-14 z-20 border-b border-[rgba(25,28,29,0.1)] bg-white/95 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wide text-[#002045] backdrop-blur-sm dark:border-white/10 dark:bg-card/95 dark:text-foreground sm:px-5">
            {group.label}
          </h3>
          <ul>
            {group.items.map((log) => (
              <GlobalLedgerRow key={log.id} log={log} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
