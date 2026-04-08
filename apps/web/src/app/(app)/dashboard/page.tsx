import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import Link from "next/link";
import {
  AlertTriangle,
  BellRing,
  CirclePlus,
  ClipboardList,
  Package,
  TrendingUp,
  Verified,
} from "lucide-react";

import { DashboardHeader } from "@/components/app/dashboard-header";
import { db } from "@/db";
import { ingredients, recipes } from "@/db/schema";
import { indonesiaTimeGreeting } from "@/lib/dashboard/greeting";
import { businessHealthSummary } from "@/lib/dashboard/margin-health";
import {
  averageCogsPercentOfSelling,
  averageMarginPercent,
  enrichRecipe,
  lossMakingCount,
  type RecipeWithMargin,
} from "@/lib/dashboard/recipe-metrics";
import { formatIdr } from "@/lib/format/currency";
import { requireAppUser } from "@/lib/auth/app-user";
import {
  ingredientsLatestActivity,
  stockValueTotal,
} from "@/lib/dashboard/dashboard-metrics";
import { formatStockActivityLabel } from "@/lib/dashboard/format-relative-wib";
import { getIngredientPriceAlerts } from "@/lib/dashboard/ingredient-price-alerts";

function num(v: string | null): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function cogsPctOfRecipe(r: RecipeWithMargin): number {
  const sell = num(r.sellingPrice);
  const hpp = num(r.totalHpp);
  if (sell <= 0) return 0;
  return Math.round((hpp / sell) * 100);
}

export default async function DashboardPage() {
  const appUser = await requireAppUser();
  const clerk = await currentUser();
  const greeting = indonesiaTimeGreeting();
  const displayName =
    clerk?.firstName || appUser.businessName.split(" ")[0] || "Partner";

  const [ingredientRows, recipeRows, priceAlertData] = await Promise.all([
    db.query.ingredients.findMany({
      where: eq(ingredients.userId, appUser.id),
    }),
    db.query.recipes.findMany({
      where: eq(recipes.userId, appUser.id),
    }),
    getIngredientPriceAlerts(appUser.id),
  ]);

  const stockValue = stockValueTotal(ingredientRows);
  const stockActivityAt = ingredientsLatestActivity(ingredientRows);
  const { alerts: priceAlerts, avgIncreasePct } = priceAlertData;
  const avgMargin = averageMarginPercent(recipeRows);
  const avgCogsPct = averageCogsPercentOfSelling(recipeRows);
  const losses = lossMakingCount(recipeRows);
  const menuCount = recipeRows.length;
  const health = businessHealthSummary({
    avgMargin,
    lossCount: losses,
    menuCount,
  });

  const enriched = recipeRows
    .map(enrichRecipe)
    .filter(Boolean) as RecipeWithMargin[];

  const topProfitable = [...enriched]
    .sort((a, b) => b.marginPct - a.marginPct)
    .slice(0, 5);

  const topHighCost = [...enriched]
    .sort((a, b) => a.marginPct - b.marginPct)
    .slice(0, 5);

  return (
    <>
      <DashboardHeader />
      <main className="mx-auto max-w-md px-6 pb-32 pt-24">
        <section className="mb-8">
          <div className="mb-6 flex items-start justify-between">
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                {greeting}
              </p>
              <h1 className="font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-primary">
                Halo, {displayName}!
              </h1>
            </div>
          </div>
          <Link
            href="/recipes"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#002045] to-[#1a365d] py-4 text-sm font-bold text-white shadow-[0_8px_24px_rgba(25,28,29,0.06)] transition-all active:scale-95"
          >
            <CirclePlus className="h-5 w-5" strokeWidth={2} />
            Tambah Resep Baru
          </Link>
          <div className="mt-4 rounded-xl bg-[#f3f4f5] p-4 dark:bg-muted/40">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Insight & alat
            </p>
            <ul className="mt-3 space-y-2.5 text-sm leading-snug text-muted-foreground">
              <li>
                <Link
                  href="/reports"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Export laporan (CSV)
                </Link>
                <span className="text-muted-foreground">
                  {" "}
                  — unduh resep & bahan untuk Excel / Sheets.
                </span>
              </li>
              <li>
                <span className="text-muted-foreground">
                  <strong className="font-semibold text-foreground">
                    Estimasi produksi
                  </strong>{" "}
                  (porsi maks dari stok): buka{" "}
                  <Link
                    href="/recipes"
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    daftar resep
                  </Link>
                  , pilih menu, lalu lihat blok &quot;Estimasi produksi&quot;
                  setelah BOM terisi.
                </span>
              </li>
            </ul>
          </div>
        </section>

        <section
          className={`mb-8 rounded-xl border p-4 ${
            health.level === "ok"
              ? "border-emerald-300/80 bg-emerald-50/60 dark:border-emerald-800/50 dark:bg-emerald-950/20"
              : health.level === "warn"
                ? "border-amber-300/80 bg-amber-50/60 dark:border-amber-800/50 dark:bg-amber-950/20"
                : "border-red-300/80 bg-red-50/60 dark:border-red-900/50 dark:bg-red-950/20"
          }`}
        >
          <p className="font-[family-name:var(--font-heading)] text-sm font-bold text-primary">
            {health.headline}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {health.detail}
          </p>
        </section>

        <section className="mb-8 grid grid-cols-1 gap-4">
          <div className="rounded-xl border border-[#c4c6cf]/15 bg-white p-6 dark:border-border/40 dark:bg-card">
            <div className="mb-2 flex items-start justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Average Gross Profit
              </span>
              {avgMargin != null ? (
                <span
                  className="flex items-center rounded-full bg-[#9ff5c1]/30 px-2 py-0.5 text-sm font-bold text-[#0a6c44] dark:bg-emerald-950/40 dark:text-emerald-300"
                  title="Rata-rata % kenaikan harga beli (dua pembelian terakhir per bahan). Harga dasar bahan = moving average."
                >
                  <TrendingUp className="mr-1 h-4 w-4" aria-hidden />
                  {avgIncreasePct != null
                    ? `${avgIncreasePct >= 0 ? "+" : ""}${avgIncreasePct.toFixed(1)}%`
                    : "stabil"}
                </span>
              ) : null}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-[family-name:var(--font-heading)] text-4xl font-extrabold text-primary">
                {avgMargin != null ? `${Math.round(avgMargin)}%` : "—"}
              </span>
              <span className="text-sm text-muted-foreground">Margin</span>
            </div>
            {avgCogsPct != null ? (
              <p className="mt-3 text-xs text-muted-foreground">
                COGS vs harga jual (rata-rata menu):{" "}
                <span className="font-semibold text-foreground">
                  {avgCogsPct.toFixed(1)}%
                </span>{" "}
                dari pendapatan
              </p>
            ) : null}
          </div>

          <div className="rounded-xl border border-[#c4c6cf]/15 bg-white p-6 dark:border-border/40 dark:bg-card">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Profitability Status
            </p>
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <p className="font-[family-name:var(--font-heading)] text-2xl font-bold text-primary">
                  {menuCount}
                </p>
                <p className="text-xs text-muted-foreground">Total Menu Items</p>
              </div>
              <div className="h-10 w-px bg-[#e1e3e4] dark:bg-border" />
              <div className="flex-1">
                <div className="flex items-center gap-1">
                  <p className="font-[family-name:var(--font-heading)] text-2xl font-bold text-destructive">
                    {losses}
                  </p>
                  <AlertTriangle className="h-5 w-5 text-destructive" aria-hidden />
                </div>
                <p className="text-xs text-muted-foreground">Loss-Making Items</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#c4c6cf]/15 bg-white p-6 dark:border-border/40 dark:bg-card">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Recent Stock Value
            </span>
            <div className="mt-2 flex items-center gap-3">
              <div className="rounded-xl bg-[#d6e3ff] p-3 text-[#001b3c]">
                <Package className="h-6 w-6" strokeWidth={1.5} />
              </div>
              <div>
                <p className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-primary">
                  {formatIdr(stockValue)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Update terakhir:{" "}
                  {stockActivityAt
                    ? formatStockActivityLabel(stockActivityAt)
                    : "—"}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="mb-4 flex items-center gap-2 font-[family-name:var(--font-heading)] text-lg font-bold text-primary">
            <BellRing className="h-5 w-5 text-[#f2bc82]" strokeWidth={2} />
            Alert Harga
          </h2>
          {priceAlerts.length === 0 ? (
            <div className="flex gap-4 rounded-xl border border-[#f2bc82]/30 bg-[#ffddba]/20 p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
              <div className="text-[#f2bc82]">
                <TrendingUp className="h-6 w-6" strokeWidth={2} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#321b00] dark:text-amber-100">
                  Belum ada kenaikan harga dari log pembelian
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#633f0f] dark:text-amber-200/90">
                  Catat minimal dua pembelian per bahan (harga naik ≥3%) agar alert
                  muncul. Resep yang memakai bahan tersebut dihitung otomatis.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {priceAlerts.slice(0, 3).map((a) => (
                <div
                  key={a.ingredientId}
                  className="flex gap-4 rounded-xl border border-[#f2bc82]/30 bg-[#ffddba]/20 p-4 dark:border-amber-900/40 dark:bg-amber-950/20"
                >
                  <div className="text-[#f2bc82]">
                    <TrendingUp className="h-6 w-6 shrink-0" strokeWidth={2} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#321b00] dark:text-amber-100">
                      Kenaikan Harga {a.ingredientName}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#633f0f] dark:text-amber-200/90">
                      Harga naik{" "}
                      <span className="font-bold">
                        {a.pctIncrease.toFixed(1)}%
                      </span>
                      {a.affectedRecipeCount > 0 ? (
                        <>
                          , berdampak pada{" "}
                          <span className="font-bold">
                            {a.affectedRecipeCount} resep
                          </span>{" "}
                          yang memakai bahan ini.
                        </>
                      ) : (
                        <>
                          . Hubungkan bahan ke resep (BOM) untuk melihat jumlah
                          resep terdampak.
                        </>
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mb-8">
          <h2 className="mb-4 flex items-center gap-2 font-[family-name:var(--font-heading)] text-lg font-bold text-primary">
            <Verified className="h-5 w-5 text-emerald-700" strokeWidth={2} />
            Top 5 Paling Menguntungkan
          </h2>
          <div className="space-y-3">
            {topProfitable.length === 0 ? (
              <p className="rounded-xl bg-white p-4 text-sm text-muted-foreground dark:bg-card">
                Tambah resep dengan harga jual untuk melihat peringkat margin.
              </p>
            ) : (
              topProfitable.map((r) => (
                <Link
                  key={r.id}
                  href={`/recipes/${r.id}`}
                  className="flex items-center justify-between rounded-xl bg-white p-4 transition-colors hover:bg-[#f8f9fa] dark:bg-card dark:hover:bg-muted/30"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#d6e3ff] to-[#adc7f7] font-[family-name:var(--font-heading)] text-sm font-bold text-primary">
                      {r.productName.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{r.productName}</p>
                      <p className="text-xs text-muted-foreground">
                        Jual {formatIdr(num(r.sellingPrice))} · HPP{" "}
                        {formatIdr(num(r.totalHpp))} · COGS {cogsPctOfRecipe(r)}%
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        COGS/porsi: {formatIdr(r.cogsPerPortion)}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-bold text-[#0a6c44] dark:text-emerald-400">
                      {Math.round(r.marginPct)}%
                    </p>
                    <p className="text-[10px] font-medium uppercase tracking-tighter text-muted-foreground">
                      Margin
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="mb-8">
          <h2 className="mb-4 flex items-center gap-2 font-[family-name:var(--font-heading)] text-lg font-bold text-primary">
            <ClipboardList className="h-5 w-5 text-destructive" strokeWidth={2} />
            Top 5 Biaya Tinggi
          </h2>
          <div className="space-y-3">
            {topHighCost.length === 0 ? (
              <p className="rounded-xl bg-white p-4 text-sm text-muted-foreground dark:bg-card">
                Data akan muncul setelah ada resep dengan margin rendah.
              </p>
            ) : (
              topHighCost.map((r) => (
                <Link
                  key={r.id}
                  href={`/recipes/${r.id}`}
                  className="flex items-center justify-between rounded-xl bg-white p-4 transition-colors hover:bg-[#f8f9fa] dark:bg-card dark:hover:bg-muted/30"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#ffdad6] to-[#ffc4be] font-[family-name:var(--font-heading)] text-sm font-bold text-red-900">
                      {r.productName.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{r.productName}</p>
                      <p className="text-xs text-muted-foreground">
                        Jual {formatIdr(num(r.sellingPrice))} · HPP{" "}
                        {formatIdr(num(r.totalHpp))} · COGS {cogsPctOfRecipe(r)}%
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        COGS/porsi: {formatIdr(r.cogsPerPortion)}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-bold text-destructive">
                      {Math.round(r.marginPct)}%
                    </p>
                    <p className="text-[10px] font-medium uppercase tracking-tighter text-muted-foreground">
                      Margin Low
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      </main>
    </>
  );
}
