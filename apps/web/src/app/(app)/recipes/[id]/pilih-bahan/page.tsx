import { X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { listIngredients } from "@/app/(app)/ingredients/actions";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { recipes } from "@/db/schema";
import { requireAppUser } from "@/lib/auth/app-user";

import { PilihBahanClient } from "./pilih-bahan-client";

export default async function PilihBahanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const appUser = await requireAppUser();

  const recipe = await db.query.recipes.findFirst({
    where: and(eq(recipes.id, id), eq(recipes.userId, appUser.id)),
    with: {
      items: { columns: { ingredientId: true } },
    },
  });

  if (!recipe) notFound();

  const used = new Set(recipe.items.map((i) => i.ingredientId));
  const allIngredients = await listIngredients();
  const available = allIngredients.filter((i) => !used.has(i.id));

  return (
    <>
      <header className="sticky top-0 z-40 flex w-full items-center justify-between border-b border-[#edeeef]/80 bg-slate-50/95 px-6 py-4 backdrop-blur-md dark:border-border dark:bg-slate-950/95">
        <div className="flex items-center gap-4">
          <Link
            href={`/recipes/${id}`}
            className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-slate-200 dark:hover:bg-slate-800"
            aria-label="Tutup"
          >
            <X className="h-5 w-5 text-indigo-900 dark:text-indigo-300" />
          </Link>
          <h1 className="font-[family-name:var(--font-heading)] text-xl font-extrabold tracking-tight text-indigo-900 dark:text-indigo-200">
            Pilih bahan
          </h1>
        </div>
      </header>
      <main className="mx-auto w-full max-w-lg px-6 pb-40 pt-6">
        <p className="mb-6 text-sm text-muted-foreground">
          Resep:{" "}
          <span className="font-semibold text-foreground">
            {recipe.productName}
          </span>
        </p>
        {available.length === 0 ? (
          <div className="rounded-xl bg-[#f3f4f5] p-8 text-center dark:bg-muted/50">
            <p className="text-sm text-muted-foreground">
              {allIngredients.length === 0
                ? "Belum ada bahan di sistem. Tambahkan di Manajemen Bahan dulu."
                : "Semua bahan sudah ada di resep ini."}
            </p>
            <Link
              href={`/recipes/${id}`}
              className="mt-4 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              Kembali ke detail
            </Link>
          </div>
        ) : (
          <PilihBahanClient recipeId={id} ingredients={available} />
        )}
      </main>
    </>
  );
}
