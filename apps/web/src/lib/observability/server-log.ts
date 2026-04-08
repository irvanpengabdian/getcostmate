/**
 * Log server-side tanpa data sensitif (email, token, isi body).
 * Produksi: satu baris JSON; dev: human-readable.
 */
export function logServerEvent(
  event: string,
  meta?: Record<string, string | number | boolean>,
): void {
  const payload = {
    ts: new Date().toISOString(),
    app: "costmate",
    event,
    ...meta,
  };
  if (process.env.NODE_ENV === "development") {
    console.info(`[costmate] ${event}`, meta ?? "");
    return;
  }
  console.info(JSON.stringify(payload));
}
