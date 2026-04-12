import { and, eq } from "drizzle-orm";
import { ArrowLeft, Package } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { TopAppBar } from "@/components/app/top-app-bar";
import { db } from "@/db";
import { ingredients } from "@/db/schema";
import { requireAppUser } from "@/lib/auth/app-user";
import { formatIdr } from "@/lib/format/currency";

import { listLogsForIngredient } from "./actions";
import { InventoryLogList } from "./log-list";
import { InventoryPurchaseForm } from "./purchase-form";

const CARD_SHADOW = "shadow-[0_8px_24px_rgba(25,28,29,0.06)]";

export default async function IngredientInventoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const appUser = await requireAppUser();

  const ingredient = await db.query.ingredients.findFirst({
    where: and(eq(ingredients.id, id), eq(ingredients.userId, appUser.id)),
  });

  if (!ingredient) notFound();

  const logs = await listLogsForIngredient(id);

  const conv = Number(ingredient.conversionRate);
  const convOk = Number.isFinite(conv) && conv > 0;

  return (
    <>
      <TopAppBar title="Pembelian & stok" />
      <main className="mx-auto w-full max-w-lg bg-[#f3f4f5] px-6 pb-32 pt-6 dark:bg-background">
        <Link
          href="/ingredients"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Kembali ke bahan
        </Link>

        <section
          className={`mb-6 rounded-xl bg-white p-5 dark:bg-card ${CARD_SHADOW}`}
        >
          <div className="mb-5 flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#d6e3ff] text-[#002045]">
              <Package className="h-6 w-6" aria-hidden />
            </div>
            <div className="min-w-0">
              <h1 className="font-[var(--font-heading)] text-xl font-bold text-primary">
                {ingredient.name}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Beli dalam <span className="font-medium">{ingredient.purchaseUnit}</span>
                , stok &amp; harga per{" "}
                <span className="font-medium">{ingredient.baseUnit}</span>
                {convOk ? (
                  <>
                    {" "}
                    · 1 {ingredient.purchaseUnit} = {conv.toLocaleString("id-ID")}{" "}
                    {ingredient.baseUnit}
                  </>
                ) : null}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 rounded-xl bg-[#f2f4f6]/90 p-4 sm:grid-cols-2 dark:bg-muted/25">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Stok (satuan dasar)</p>
              <p className="mt-1 font-[var(--font-heading)] text-2xl font-extrabold tabular-nums tracking-tight text-[#002045] dark:text-foreground">
                {Number(ingredient.currentStockInBaseUnit).toLocaleString("id-ID", {
                  maximumFractionDigits: 2,
                })}{" "}
                <span className="text-lg font-extrabold">{ingredient.baseUnit}</span>
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Harga per {ingredient.baseUnit}
              </p>
              <p className="mt-1 font-[var(--font-heading)] text-2xl font-extrabold tabular-nums tracking-tight text-[#002045] dark:text-foreground">
                {formatIdr(Number(ingredient.currentPricePerBaseUnit))}
              </p>
              <p className="mt-1 text-[10px] leading-snug text-muted-foreground">
                Rata-rata bergerak terbobot dari pembelian
              </p>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="mb-2 font-[var(--font-heading)] text-lg font-bold text-primary">
            Catat pembelian
          </h2>
          <p className="mb-4 text-xs text-muted-foreground">
            Isi formulir berikut; stok dan harga dasar diperbarui otomatis (WMA).
          </p>
          {convOk ? (
            <div className={`rounded-xl bg-white p-5 dark:bg-card ${CARD_SHADOW}`}>
              <InventoryPurchaseForm
                key={logs[0]?.id ?? "empty"}
                ingredientId={id}
                purchaseUnit={ingredient.purchaseUnit}
              />
            </div>
          ) : (
            <p className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
              Konversi bahan harus lebih dari 0. Edit bahan di daftar bahan terlebih
              dahulu.
            </p>
          )}
        </section>

        <section>
          <h2 className="mb-3 font-[var(--font-heading)] text-lg font-bold text-primary">
            Riwayat pembelian
          </h2>
          <InventoryLogList
            logs={logs}
            baseUnit={ingredient.baseUnit}
            purchaseUnit={ingredient.purchaseUnit}
          />
        </section>
      </main>
    </>
  );
}
