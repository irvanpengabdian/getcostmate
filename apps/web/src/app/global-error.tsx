"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  void error;
  return (
    <html lang="id">
      <body className="flex min-h-dvh flex-col items-center justify-center bg-[#f8f9fa] px-6">
        <p className="font-sans text-lg font-bold text-[#002045]">CostMate</p>
        <p className="mt-2 text-center text-sm text-neutral-600">
          Aplikasi mengalami gangguan. Silakan muat ulang.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 rounded-xl bg-[#002045] px-6 py-3 text-sm font-bold text-white"
        >
          Muat ulang
        </button>
      </body>
    </html>
  );
}
