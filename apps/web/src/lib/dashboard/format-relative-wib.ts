const WIB = "Asia/Jakarta";

function parts(d: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: WIB,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);
}

function timeHm(d: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: WIB,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

function ymdKey(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: WIB,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/** Human-readable "last update" for dashboard stock card (WIB). */
export function formatStockActivityLabel(d: Date, now = new Date()): string {
  const t = timeHm(d);
  if (ymdKey(d) === ymdKey(now)) return `Hari ini, ${t}`;
  const y = new Date(now);
  y.setDate(y.getDate() - 1);
  if (ymdKey(d) === ymdKey(y)) return `Kemarin, ${t}`;
  const p = parts(d);
  const day = p.find((x) => x.type === "day")?.value ?? "";
  const month = p.find((x) => x.type === "month")?.value ?? "";
  return `${day} ${month}, ${t}`;
}
