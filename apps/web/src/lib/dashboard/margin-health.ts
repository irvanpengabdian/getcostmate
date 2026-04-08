/** Target margin rata-rata menu (persen). Di bawah ini = peringatan. */
export const MARGIN_SAFE_MIN_PCT = 25;
/** Di bawah ambang ini = risiko (kecuali sudah ditangani oleh aturan rugi). */
export const MARGIN_WARN_MIN_PCT = 10;

export type BusinessHealthLevel = "ok" | "warn" | "danger";

export function businessHealthSummary(input: {
  avgMargin: number | null;
  lossCount: number;
  menuCount: number;
}): {
  level: BusinessHealthLevel;
  headline: string;
  detail: string;
} {
  const { avgMargin, lossCount, menuCount } = input;

  if (menuCount === 0) {
    return {
      level: "warn",
      headline: "Belum ada menu",
      detail: "Tambah resep dengan harga jual dan BOM agar insight margin aktif.",
    };
  }

  if (lossCount > 0) {
    return {
      level: "danger",
      headline: "Risiko rugi",
      detail: `${lossCount} menu dengan HPP ≥ harga jual. Tinjau harga atau resep.`,
    };
  }

  if (avgMargin == null) {
    return {
      level: "warn",
      headline: "Margin belum terhitung",
      detail: "Pastikan setiap resep punya harga jual > 0.",
    };
  }

  if (avgMargin < MARGIN_WARN_MIN_PCT) {
    return {
      level: "danger",
      headline: "Margin sangat rendah",
      detail: `Rata-rata ${avgMargin.toFixed(0)}%. Disarankan ≥ ${MARGIN_SAFE_MIN_PCT}% agar ada ruang operasional.`,
    };
  }

  if (avgMargin < MARGIN_SAFE_MIN_PCT) {
    return {
      level: "warn",
      headline: "Perhatian",
      detail: `Margin rata-rata ${avgMargin.toFixed(0)}%. Pertimbangkan efisiensi BOM atau penyesuaian harga.`,
    };
  }

  return {
    level: "ok",
    headline: "Margin relatif aman",
    detail: `Rata-rata ${avgMargin.toFixed(0)}% (target disarankan ≥ ${MARGIN_SAFE_MIN_PCT}%).`,
  };
}
