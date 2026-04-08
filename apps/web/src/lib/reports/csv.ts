/** BOM UTF-8 agar Excel mengenali encoding. */
export const CSV_UTF8_BOM = "\uFEFF";

function escapeCell(v: unknown): string {
  if (v == null || v === "") return "";
  const s = String(v);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function toCsvRow(cells: unknown[]): string {
  return cells.map(escapeCell).join(",");
}

export function toCsv(rows: unknown[][]): string {
  return rows.map((r) => toCsvRow(r)).join("\r\n");
}
