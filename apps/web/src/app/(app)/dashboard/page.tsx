import { currentUser } from "@clerk/nextjs/server";
import type { ReactNode } from "react";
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

import { DashboardEmptyActivation } from "@/components/app/dashboard/dashboard-empty-activation";
import { InsightToolsPanel } from "@/components/app/dashboard/insight-tools-panel";
import { DashboardHeader } from "@/components/app/dashboard-header";
import { requireAppUser } from "@/lib/auth/app-user";
import { formatStockActivityLabel } from "@/lib/dashboard/format-relative-wib";
import { getDashboardPageData } from "@/lib/dashboard/get-dashboard-page-data";
import { indonesiaTimeGreeting } from "@/lib/dashboard/greeting";
import {
  cogsPctOfRecipe,
  type RecipeWithMargin,
} from "@/lib/dashboard/recipe-metrics";
import { formatIdr } from "@/lib/format/currency";

function num(v: string | null): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function healthSurfaceClass(level: "ok" | "warn" | "danger") {
  if (level === "ok") return "bg-emerald-500/[0.07] dark:bg-emerald-500/10";
  if (level === "warn") return "bg-amber-500/[0.09] dark:bg-amber-500/10";
  return "bg-[#F59E0B]/[0.11] dark:bg-[#F59E0B]/12";
}

function MetricCard({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl bg-card p-6 shadow-[0_24px_40px_-12px_rgba(25,28,30,0.07)] dark:shadow-[0_24px_40px_-12px_rgba(0,0,0,0.25)]">
      {children}
    </div>
  );
}

function RecipeRankRow({
  r,
  variant,
}: {
  r: RecipeWithMargin;
  variant: "profit" | "cost";
}) {
  const accent =
    variant === "profit"
      ? "from-[#d6e3ff] to-[#adc7f7] text-[#002045]"
      : "from-[#ffddb8]/90 to-[#ffb86c]/35 text-[#653e00]";

  return (
    <Link
      href={`/recipes/${r.id}`}
      className="flex items-center justify-between rounded-xl bg-card p-4 shadow-[0_16px_32px_-14px_rgba(25,28,30,0.06)] transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_22px_40px_-12px_rgba(25,28,30,0.09)] dark:hover:shadow-[0_22px_40px_-12px_rgba(0,0,0,0.2)]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br font-[var(--font-heading)] text-sm font-extrabold ${accent}`}
        >
          {r.productName.slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {r.productName}
          </p>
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
        <p
          className={`font-[var(--font-heading)] text-xl font-extrabold tabular-nums ${
            variant === "profit"
              ? "text-[#0a6c44] dark:text-emerald-400"
              : "text-[#b45309] dark:text-amber-400"
          }`}
        >
          {Math.round(r.marginPct)}%
        </p>
        <p className="text-[10px] font-medium uppercase tracking-tighter text-muted-foreground">
          {variant === "profit" ? "Margin" : "Margin rendah"}
        </p>
      </div>
    </Link>
  );
}

export default async function DashboardPage() {
  const appUser = await requireAppUser();
  const clerk = await currentUser();
  const greeting = indonesiaTimeGreeting();
  const displayName =
    clerk?.firstName || appUser.businessName.split(" ")[0] || "Partner";

  const d = await getDashboardPageData(appUser.id);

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
              <h1 className="font-[var(--font-heading)] text-3xl font-extrabold tracking-tight text-primary">
                Halo, {displayName}!
              </h1>
            </div>
          </div>
          <Link
            href="/recipes"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#002045] to-[#1a365d] py-4 font-[var(--font-heading)] text-sm font-bold text-white shadow-[0_20px_36px_-12px_rgba(25,28,30,0.12)] transition-all active:scale-[0.98]"
          >
            <CirclePlus className="h-5 w-5" strokeWidth={2} />
            Tambah resep baru
          </Link>
        </section>

        {/* Primary metrics — Average Gross Profit & stock first (Digital Architect priority) */}
        <section className="mb-8 space-y-4 rounded-2xl bg-muted/50 p-4 dark:bg-muted/20">
          <MetricCard>
            <div className="mb-2 flex items-start justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Average gross profit
              </span>
              {d.avgMargin != null ? (
                <span
                  className="flex items-center rounded-full bg-[#9ff5c1]/35 px-2 py-0.5 font-[var(--font-heading)] text-sm font-extrabold text-[#0a6c44] dark:bg-emerald-950/40 dark:text-emerald-300"
                  title="Rata-rata % kenaikan harga beli (dua pembelian terakhir per bahan)."
                >
                  <TrendingUp className="mr-1 h-4 w-4" aria-hidden />
                  {d.avgIncreasePct != null
                    ? `${d.avgIncreasePct >= 0 ? "+" : ""}${d.avgIncreasePct.toFixed(1)}%`
                    : "stabil"}
                </span>
              ) : null}
            </div>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-[var(--font-heading)] text-4xl font-extrabold tracking-tight text-primary tabular-nums sm:text-5xl">
                {d.avgMargin != null ? `${Math.round(d.avgMargin)}%` : "—"}
              </span>
              <span className="text-sm text-muted-foreground">Margin</span>
            </div>
            {d.avgCogsPct != null ? (
              <p className="mt-3 text-xs text-muted-foreground">
                COGS vs harga jual (rata-rata menu):{" "}
                <span className="font-[var(--font-heading)] text-sm font-extrabold text-foreground tabular-nums">
                  {d.avgCogsPct.toFixed(1)}%
                </span>{" "}
                dari pendapatan
              </p>
            ) : null}
          </MetricCard>

          <MetricCard>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Recent stock value
            </span>
            <div className="mt-3 flex items-center gap-3">
              <div className="rounded-xl bg-[#d6e3ff] p-3 text-[#001b3c] dark:bg-primary/15 dark:text-primary">
                <Package className="h-6 w-6" strokeWidth={1.5} />
              </div>
              <div>
                <p className="font-[var(--font-heading)] text-3xl font-extrabold tracking-tight text-primary tabular-nums sm:text-4xl">
                  {formatIdr(d.stockValue)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Update terakhir:{" "}
                  {d.stockActivityAt
                    ? formatStockActivityLabel(d.stockActivityAt)
                    : "—"}
                </p>
              </div>
            </div>
          </MetricCard>

          <MetricCard>
            <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Profitability status
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-muted/40 px-3 py-3 dark:bg-muted/25">
                <p className="font-[var(--font-heading)] text-3xl font-extrabold tabular-nums text-primary">
                  {d.menuCount}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Total menu</p>
              </div>
              <div className="rounded-xl bg-muted/40 px-3 py-3 dark:bg-muted/25">
                <div className="flex items-center gap-1.5">
                  <p className="font-[var(--font-heading)] text-3xl font-extrabold tabular-nums text-[#b45309]">
                    {d.losses}
                  </p>
                  <AlertTriangle
                    className="h-5 w-5 shrink-0 text-[#b45309]"
                    aria-hidden
                  />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Menu HPP ≥ jual
                </p>
              </div>
            </div>
          </MetricCard>
        </section>

        <section
          className={cnHealth(
            "mb-8 rounded-xl p-5 shadow-[0_20px_36px_-14px_rgba(25,28,30,0.06)]",
            d.health.level,
          )}
        >
          <p className="font-[var(--font-heading)] text-sm font-bold text-primary">
            {d.health.headline}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            {d.health.detail}
          </p>
        </section>

        <section className="mb-8">
          <InsightToolsPanel />
        </section>

        <section className="mb-8">
          <h2 className="mb-4 flex items-center gap-2 font-[var(--font-heading)] text-lg font-bold text-primary">
            <BellRing className="h-5 w-5 text-[#dd8d00]" strokeWidth={2} />
            Alert harga
          </h2>
          {d.priceAlerts.length === 0 ? (
            <DashboardEmptyActivation
              title="Belum ada kenaikan signifikan"
              description="Catat minimal dua pembelian per bahan (harga naik ≥3%) agar alert muncul. Resep yang memakai bahan tersebut dihitung otomatis."
              actionHref="/ingredients"
              actionLabel="Kelola inventori"
            />
          ) : (
            <div className="space-y-3">
              {d.priceAlerts.slice(0, 3).map((a) => (
                <div
                  key={a.ingredientId}
                  className="rounded-xl bg-[#ffddba]/25 p-4 shadow-[0_20px_36px_-14px_rgba(25,28,30,0.06)] dark:bg-amber-950/20"
                >
                  <div className="flex gap-3">
                    <div className="shrink-0 text-[#dd8d00]">
                      <TrendingUp className="h-6 w-6" strokeWidth={2} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#321b00] dark:text-amber-100">
                        Kenaikan harga {a.ingredientName}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[#633f0f] dark:text-amber-200/90">
                        Harga naik{" "}
                        <span className="font-[var(--font-heading)] font-extrabold tabular-nums">
                          {a.pctIncrease.toFixed(1)}%
                        </span>
                        {a.affectedRecipeCount > 0 ? (
                          <>
                            , berdampak pada{" "}
                            <span className="font-[var(--font-heading)] font-extrabold tabular-nums">
                              {a.affectedRecipeCount}
                            </span>{" "}
                            resep.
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
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mb-8">
          <h2 className="mb-4 flex items-center gap-2 font-[var(--font-heading)] text-lg font-bold text-primary">
            <Verified className="h-5 w-5 text-[#0a6c44]" strokeWidth={2} />
            Top 5 paling menguntungkan
          </h2>
          <div className="space-y-3 rounded-2xl bg-muted/40 p-3 dark:bg-muted/15">
            {d.topProfitable.length === 0 ? (
              <DashboardEmptyActivation
                title="Belum ada peringkat margin"
                description="Tambah resep lengkap dengan harga jual dan BOM untuk melihat menu paling menguntungkan."
                actionHref="/recipes"
                actionLabel="Tambah resep"
              />
            ) : (
              d.topProfitable.map((r) => (
                <RecipeRankRow key={r.id} r={r} variant="profit" />
              ))
            )}
          </div>
        </section>

        <section className="mb-8">
          <h2 className="mb-4 flex items-center gap-2 font-[var(--font-heading)] text-lg font-bold text-primary">
            <ClipboardList className="h-5 w-5 text-[#dd8d00]" strokeWidth={2} />
            Top 5 biaya tinggi
          </h2>
          <div className="space-y-3 rounded-2xl bg-muted/40 p-3 dark:bg-muted/15">
            {d.topHighCost.length === 0 ? (
              <DashboardEmptyActivation
                title="Belum ada data biaya tinggi"
                description="Peringkat muncul setelah ada resep dengan margin yang dapat dihitung. Mulai dari satu menu utama."
                actionHref="/recipes"
                actionLabel="Tambah resep"
              />
            ) : (
              d.topHighCost.map((r) => (
                <RecipeRankRow key={r.id} r={r} variant="cost" />
              ))
            )}
          </div>
        </section>
      </main>
    </>
  );
}

function cnHealth(base: string, level: "ok" | "warn" | "danger") {
  return `${base} ${healthSurfaceClass(level)}`;
}
