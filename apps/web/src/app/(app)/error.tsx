"use client";

import { useEffect } from "react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[costmate] route error", error.digest ?? error.message);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-6 py-16">
      <p className="font-[family-name:var(--font-heading)] text-lg font-bold text-primary">
        Terjadi kesalahan
      </p>
      <p className="mt-2 max-w-sm text-center text-sm text-muted-foreground">
        Muat ulang halaman atau coba lagi. Jika berlanjut, hubungi dukungan.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-xl bg-gradient-to-br from-[#002045] to-[#1a365d] px-6 py-3 text-sm font-bold text-white shadow-lg"
      >
        Coba lagi
      </button>
    </div>
  );
}
