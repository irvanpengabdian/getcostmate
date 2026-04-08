import Link from "next/link";
import { auth } from "@clerk/nextjs/server";

export default async function Home() {
  const { userId } = await auth();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col justify-center px-6 py-16">
      <div className="max-w-xl">
        <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
          MVP
        </p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-primary font-[var(--font-heading)]">
          CostMate
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          Kelola bahan, susun resep, dan lihat HPP secara real-time.
        </p>
        <div className="mt-8 flex gap-3">
          {userId ? (
            <>
            <Link
              href="/dashboard"
              className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
            >
              Buka Dashboard
            </Link>
            <Link
              href="/ingredients"
              className="rounded-xl bg-secondary px-5 py-3 text-sm font-semibold text-secondary-foreground"
            >
              Kelola Bahan
            </Link>
            </>
          ) : (
            <>
            <Link
              href="/sign-in"
              className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
            >
              Masuk
            </Link>
            <Link
              href="/sign-up"
              className="rounded-xl bg-secondary px-5 py-3 text-sm font-semibold text-secondary-foreground"
            >
              Daftar
            </Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
