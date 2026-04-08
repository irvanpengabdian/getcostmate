/** Basis URL publik R2 (tanpa slash akhir). */
export function getR2PublicBaseUrl(): string | null {
  const raw = process.env.R2_PUBLIC_BASE_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/$/, "");
}

/**
 * Pastikan URL foto hanya menunjuk ke objek yang diunggah user (prefix recipes/{userId}/).
 */
export function assertValidRecipeCoverUrl(
  url: string,
  appUserId: string,
): void {
  const base = getR2PublicBaseUrl();
  if (!base) {
    throw new Error("Penyimpanan foto belum dikonfigurasi.");
  }
  if (!url.startsWith("https://")) {
    throw new Error("URL foto tidak valid.");
  }
  const prefix = `${base}/recipes/${appUserId}/`;
  if (!url.startsWith(prefix)) {
    throw new Error("URL foto tidak valid.");
  }
}
