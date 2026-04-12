/**
 * Groups purchase-related logs by calendar day (Asia/Jakarta) for ledger UI.
 */

export type PurchaseLedgerDayGroup<T> = {
  dayKey: string;
  label: string;
  items: T[];
};

function jakartaYmd(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function longDateLabelId(dayKey: string): string {
  const [y, m, da] = dayKey.split("-").map((x) => Number(x));
  if (!y || !m || !da) return dayKey;
  const utc = Date.UTC(y, m - 1, da, 12, 0, 0);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(utc));
}

function dayStickyLabel(dayKey: string, todayKey: string, yesterdayKey: string): string {
  if (dayKey === todayKey) return "Hari ini";
  if (dayKey === yesterdayKey) return "Kemarin";
  return longDateLabelId(dayKey);
}

/**
 * Groups logs by Jakarta calendar day, newest day first. Preserves input order within each day.
 */
export function groupPurchaseLedgerByDay<T extends { purchasedAt: Date }>(
  logs: T[],
): PurchaseLedgerDayGroup<T>[] {
  const now = new Date();
  const todayKey = jakartaYmd(now);
  const y = new Date(now);
  y.setDate(y.getDate() - 1);
  const yesterdayKey = jakartaYmd(y);

  const map = new Map<string, T[]>();
  for (const log of logs) {
    const key = jakartaYmd(log.purchasedAt);
    const list = map.get(key);
    if (list) list.push(log);
    else map.set(key, [log]);
  }

  const keys = [...map.keys()].sort((a, b) => b.localeCompare(a));
  return keys.map((dayKey) => ({
    dayKey,
    label: dayStickyLabel(dayKey, todayKey, yesterdayKey),
    items: map.get(dayKey)!,
  }));
}
