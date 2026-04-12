import type { ComponentType, CSSProperties } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Calculator,
  Check,
  ChevronDown,
  FileEdit,
  LayoutDashboard,
  Package,
  Trash2,
  TrendingUp,
  Users,
  UtensilsCrossed,
  Warehouse,
  Zap,
} from "lucide-react";

import { cn } from "@/lib/utils";

/** Wireframe + DESIGN.md — waspada F&B (bukan merah sistem) */
const surface = "#f7f9fb";
const onSurface = "#191c1e";
const tertiaryIcon = "#b45309";

type CostMateLandingProps = {
  signedIn: boolean;
};

const nav = [
  { href: "#solusi", label: "Solusi" },
  { href: "#fitur", label: "Fitur" },
  { href: "#testimoni", label: "Testimoni" },
  { href: "#harga", label: "Harga" },
  { href: "#faq", label: "FAQ" },
];

const ambientShadow =
  "shadow-[0_32px_48px_-4px_rgba(25,28,30,0.06)] hover:shadow-[0_36px_52px_-4px_rgba(25,28,30,0.08)]";

export function CostMateLanding({ signedIn }: CostMateLandingProps) {
  return (
    <div
      className="min-h-dvh text-[color:var(--cm-on)]"
      style={
        {
          "--cm-surface": surface,
          "--cm-on": onSurface,
          backgroundColor: surface,
        } as CSSProperties
      }
    >
      <a
        href="#isi"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-white focus:px-3 focus:py-2 focus:shadow-lg focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[color:rgba(196,198,207,0.35)]"
      >
        Lewati ke konten
      </a>

      <header className="fixed inset-x-0 top-0 z-50 border-b border-transparent bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-4 px-6">
          <Link
            href="/"
            className="font-[var(--font-heading)] text-xl font-extrabold tracking-tight text-[#002045]"
          >
            CostMate
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-[#43474e] transition-colors hover:text-[#0a6c44]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-3">
            {signedIn ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#1a365d] to-[#002045] px-5 py-2.5 font-[var(--font-heading)] text-sm font-bold text-white transition-opacity hover:opacity-90 active:scale-[0.98]"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="hidden text-sm font-medium text-[#43474e] transition-colors hover:text-[#002045] sm:inline"
                >
                  Masuk
                </Link>
                <Link
                  href="/sign-up"
                  className="inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#1a365d] to-[#002045] px-5 py-2.5 font-[var(--font-heading)] text-sm font-bold text-white transition-opacity hover:opacity-90 active:scale-[0.98]"
                >
                  Coba gratis
                </Link>
              </>
            )}
          </div>
        </div>
        <nav className="flex gap-4 overflow-x-auto border-t border-[rgba(196,198,207,0.2)] bg-[#f7f9fb]/90 px-6 py-2 md:hidden [&::-webkit-scrollbar]:hidden">
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="shrink-0 text-xs font-semibold text-[#43474e] hover:text-[#0a6c44]"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <main id="isi" className="pt-[6.75rem] md:pt-[4.25rem]">
        {/* Hero */}
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:py-24 lg:grid-cols-2">
          <div className="space-y-8">
            <h1 className="font-[var(--font-heading)] text-4xl font-extrabold leading-[1.1] tracking-tight text-[#002045] sm:text-5xl md:text-6xl">
              Hentikan kebocoran profit. Hitung HPP otomatis,{" "}
              <span className="text-[#0a6c44]">presisi, dan real-time.</span>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-[#43474e]">
              Amankan margin dengan perhitungan yang mengikuti harga bahan
              terbaru. Hemat waktu mengelola inventaris, resep, dan food cost
              F&amp;B — dalam satu alur di CostMate.
            </p>
            <div className="flex flex-wrap gap-4">
              {signedIn ? (
                <Link
                  href="/dashboard"
                  className={cn(
                    "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#1a365d] to-[#002045] px-8 py-4 text-sm font-bold text-white transition-opacity hover:opacity-90 font-[var(--font-heading)]",
                    ambientShadow,
                  )}
                >
                  Buka dashboard
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              ) : (
                <>
                  <Link
                    href="/sign-up"
                    className={cn(
                      "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#1a365d] to-[#002045] px-8 py-4 text-sm font-bold text-white transition-opacity hover:opacity-90 font-[var(--font-heading)]",
                      ambientShadow,
                    )}
                  >
                    Coba gratis sekarang
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                  <a
                    href="#fitur"
                    className="inline-flex items-center justify-center rounded-xl bg-[#e6e8ea] px-8 py-4 text-sm font-bold text-[#002045] transition-colors hover:bg-[#e0e3e5] font-[var(--font-heading)]"
                  >
                    Lihat demo
                  </a>
                </>
              )}
            </div>
            <p className="text-xs text-[#43474e]">
              Tanpa kartu kredit untuk mulai · Data per pengguna terisolasi
            </p>
          </div>

          <div className="relative">
            <div
              className={cn(
                "overflow-hidden rounded-2xl bg-[#f2f4f6] p-4",
                ambientShadow,
              )}
            >
              <HeroDashboardVisual />
            </div>
            <div
              className={cn(
                "absolute -bottom-6 -left-2 hidden rounded-xl bg-white p-6 md:block md:-left-6",
                ambientShadow,
              )}
            >
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-[#9ff5c1]">
                  <TrendingUp
                    className="size-5 text-[#0a6c44]"
                    aria-hidden
                  />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#43474e]">
                    Profit margin (contoh)
                  </p>
                  <p className="font-[var(--font-heading)] text-xl font-bold text-[#002045]">
                    +24,8%
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Masalah — tonal layer */}
        <section
          id="solusi"
          className="scroll-mt-24 bg-[#f2f4f6] py-20 md:py-24"
        >
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-14 text-center md:mb-16">
              <h2 className="font-[var(--font-heading)] text-3xl font-extrabold text-[#002045] md:text-4xl">
                Masalah pemilik bisnis F&amp;B
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-[#43474e]">
                Tantangan harian yang menguras energi dan profit tanpa sistem
                yang konsisten.
              </p>
            </div>
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
              {[
                {
                  title: "Kesulitan hitung HPP",
                  Icon: Calculator,
                  tone: tertiaryIcon,
                },
                {
                  title: "Pemborosan bahan",
                  Icon: Trash2,
                  tone: tertiaryIcon,
                },
                {
                  title: "Stok tidak terpantau",
                  Icon: Package,
                  tone: tertiaryIcon,
                },
                {
                  title: "Entry resep manual",
                  Icon: FileEdit,
                  tone: tertiaryIcon,
                },
                {
                  title: "Margin tidak jelas",
                  Icon: BarChart3,
                  tone: tertiaryIcon,
                },
              ].map(({ title, Icon, tone }) => (
                <li
                  key={title}
                  className="flex flex-col gap-4 rounded-xl bg-white p-8 transition-transform hover:-translate-y-0.5"
                  style={{ boxShadow: "0 24px 40px -8px rgba(25,28,30,0.05)" }}
                >
                  <Icon
                    className="size-9 shrink-0"
                    style={{ color: tone }}
                    aria-hidden
                  />
                  <h3 className="font-[var(--font-heading)] text-lg font-bold leading-tight text-[#002045]">
                    {title}
                  </h3>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Fitur */}
        <section id="fitur" className="scroll-mt-24 py-20 md:py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-14 text-center md:mb-16">
              <h2 className="font-[var(--font-heading)] text-3xl font-extrabold text-[#002045] md:text-4xl">
                Solusi cerdas untuk skalabilitas
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-[#43474e]">
                CostMate dirancang untuk alur operasional F&amp;B: dari bahan
                baku hingga margin per menu.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              <FeatureTile
                icon={Zap}
                title="Perhitungan HPP otomatis"
                desc="Biaya per porsi mengikuti harga dan takaran bahan terbaru — tanpa spreadsheet rapuh."
                iconWrapClass="bg-[#9ff5c1] text-[#0a6c44]"
              />
              <FeatureTile
                icon={Warehouse}
                title="Manajemen stok"
                desc="Pantau persediaan, log pembelian, dan sisa bahan agar varians lebih terkendali."
                iconWrapClass="bg-[#d6e3ff] text-[#002045]"
              />
              <FeatureTile
                icon={UtensilsCrossed}
                title="Resep & BOM"
                desc="Susun komposisi menu, lihat dampak perubahan harga bahan ke food cost."
                iconWrapClass="bg-[#9ff5c1] text-[#0a6c44]"
              />
              <FeatureTile
                icon={Bell}
                title="Sinyal & alert"
                desc="Tandai perubahan signifikan pada struktur biaya agar Anda bisa merespons cepat."
                iconWrapClass="bg-[#ffddb8] text-[#b45309]"
              />
              <FeatureTile
                icon={LayoutDashboard}
                title="Dashboard & export"
                desc="Ringkasan operasional dan ekspor CSV untuk analisis lanjutan."
                iconWrapClass="bg-[#d6e3ff] text-[#002045]"
              />
              <FeatureTile
                icon={Users}
                title="Siap untuk tim"
                desc="Akses masuk terpisah per pengguna; paket bisnis mendukung kolaborasi skala outlet."
                iconWrapClass="bg-[#9ff5c1] text-[#0a6c44]"
              />
            </div>
          </div>
        </section>

        {/* Langkah */}
        <section className="bg-[#eceef0] py-20 md:py-24">
          <div className="mx-auto max-w-7xl px-6">
            <h2 className="mb-14 text-center font-[var(--font-heading)] text-3xl font-extrabold text-[#002045] md:mb-16 md:text-4xl">
              5 langkah menuju bisnis presisi
            </h2>
            <ol className="grid grid-cols-1 gap-10 md:grid-cols-5 md:gap-8">
              {[
                {
                  n: "01",
                  title: "Daftar akun",
                  body: "Mulai gratis, tanpa kartu kredit.",
                },
                {
                  n: "02",
                  title: "Input bahan",
                  body: "Catat harga, satuan, dan stok awal.",
                },
                {
                  n: "03",
                  title: "Rakit resep",
                  body: "Hubungkan bahan ke menu & porsi.",
                },
                {
                  n: "04",
                  title: "Pantau margin",
                  body: "Lihat HPP dan profitabilitas per item.",
                },
                {
                  n: "05",
                  title: "Optimalkan",
                  body: "Sesuaikan menu, stok, dan pembelian.",
                },
              ].map((s) => (
                <li key={s.n} className="space-y-3 text-center">
                  <p className="font-[var(--font-heading)] text-5xl font-black text-[#002045]/10 md:text-6xl">
                    {s.n}
                  </p>
                  <h3 className="font-[var(--font-heading)] font-bold text-[#002045]">
                    {s.title}
                  </h3>
                  <p className="text-sm text-[#43474e]">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Testimoni */}
        <section id="testimoni" className="scroll-mt-24 py-20 md:py-24">
          <div className="mx-auto max-w-7xl px-6">
            <h2 className="mb-14 text-center font-[var(--font-heading)] text-3xl font-extrabold text-[#002045] md:mb-16 md:text-4xl">
              Kata mereka tentang CostMate
            </h2>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {[
                {
                  quote:
                    "Dulu saya butuh berjam-jam untuk hitung HPP manual. Sekarang angka margin per menu jauh lebih jelas.",
                  who: "Budi S.",
                  role: "Owner, kafe",
                  initial: "B",
                },
                {
                  quote:
                    "Stok dan resep dalam satu alur membantu saat kami menambah variasi menu tanpa chaos spreadsheet.",
                  who: "Linda W.",
                  role: "Founder, restoran",
                  initial: "L",
                },
                {
                  quote:
                    "Begitu harga bahan berubah, kami bisa cepat menilai dampaknya ke food cost sebelum jualan rugi.",
                  who: "Chef Indra",
                  role: "Executive chef",
                  initial: "I",
                },
              ].map((t) => (
                <blockquote
                  key={t.who}
                  className={cn(
                    "flex flex-col rounded-xl bg-white p-8 italic leading-relaxed text-[#43474e]",
                    ambientShadow,
                  )}
                >
                  <p>“{t.quote}”</p>
                  <footer className="mt-8 flex items-center gap-4 not-italic">
                    <span
                      className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#9ff5c1] font-[var(--font-heading)] text-sm font-bold text-[#17724a]"
                      aria-hidden
                    >
                      {t.initial}
                    </span>
                    <div>
                      <p className="font-[var(--font-heading)] font-bold text-[#002045]">
                        {t.who}
                      </p>
                      <p className="text-xs text-[#43474e]">{t.role}</p>
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* Harga */}
        <section
          id="harga"
          className="scroll-mt-24 bg-[#f2f4f6] py-20 md:py-24"
        >
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-14 text-center md:mb-16">
              <h2 className="font-[var(--font-heading)] text-3xl font-extrabold text-[#002045] md:text-4xl">
                Investasi untuk profit berkelanjutan
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-[#43474e]">
                Mulai gratis, lalu naikkan paket saat operasional Anda
                berkembang. Trial 14 hari untuk paket berbayar.
              </p>
            </div>
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-3">
              <PricingBlock
                name="Gratis"
                sub="Untuk mulai dan validasi alur"
                price="Rp 0"
                suffix="/ selamanya"
                features={[
                  "1 outlet",
                  "Hingga 50 bahan baku",
                  "Hingga 20 resep",
                  "HPP & stok dasar",
                ]}
                cta={signedIn ? "Ke dashboard" : "Daftar sekarang"}
                href={signedIn ? "/dashboard" : "/sign-up"}
                variant="muted"
              />
              <PricingBlock
                name="Pro"
                sub="Operasional harian yang serius"
                price="Rp 69.000"
                suffix="/ bulan"
                badge="Paling populer"
                features={[
                  "Bahan & resep tanpa batas praktis",
                  "Export laporan CSV",
                  "Dashboard insight lengkap",
                  "Prioritas support email",
                ]}
                cta={signedIn ? "Kelola langganan" : "Coba 14 hari gratis"}
                href={signedIn ? "/dashboard" : "/sign-up"}
                variant="highlight"
              />
              <PricingBlock
                name="Bisnis"
                sub="Tim, skala, dan integrasi"
                price="Rp 299.000"
                suffix="/ bulan"
                features={[
                  "Semua fitur Pro",
                  "Multi-user (sesuai paket)",
                  "Akses API",
                  "Pelaporan lebih fleksibel",
                ]}
                cta="Hubungi kami"
                href="mailto:support@costmate.app"
                variant="muted"
              />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 py-20 md:py-24">
          <div className="mx-auto max-w-[600px] px-6">
            <h2 className="mb-10 text-center font-[var(--font-heading)] text-3xl font-extrabold text-[#002045] md:mb-12">
              Pertanyaan yang sering diajukan
            </h2>
            <div className="space-y-4">
              {[
                {
                  q: "Apakah CostMate bisa digunakan secara offline?",
                  a: "CostMate berbasis cloud agar data tersinkron antar perangkat. Anda membutuhkan koneksi internet untuk mengakses aplikasi.",
                },
                {
                  q: "Bagaimana jika saya butuh bantuan teknis?",
                  a: "Tim support membantu via email; pelanggan Pro dan Bisnis mendapat prioritas respons.",
                },
                {
                  q: "Dapatkah saya mengimpor data dari Excel?",
                  a: "Anda dapat menyiapkan data dalam format CSV dan mengelola bahan serta resep langsung di aplikasi.",
                },
                {
                  q: "Apakah data saya aman?",
                  a: "Autentikasi per pengguna dan isolasi data per akun; infrastruktur disiapkan dengan praktik keamanan standar.",
                },
              ].map((item) => (
                <details
                  key={item.q}
                  className="group rounded-xl bg-white p-6 open:shadow-[0_32px_48px_-4px_rgba(25,28,30,0.06)]"
                  style={{ boxShadow: "0 16px 32px -8px rgba(25,28,30,0.04)" }}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-[var(--font-heading)] font-bold text-[#002045] outline-none [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <ChevronDown
                      className="size-5 shrink-0 text-[#43474e] transition group-open:rotate-180"
                      aria-hidden
                    />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[#43474e]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#f2f4f6] pb-16 pt-12">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 md:grid-cols-4">
          <div className="space-y-4 md:col-span-1">
            <p className="font-[var(--font-heading)] text-lg font-extrabold text-[#002045]">
              CostMate
            </p>
            <p className="text-sm leading-relaxed text-[#43474e]">
              Precision F&amp;B engineering — HPP, resep, dan stok dalam satu
              alur untuk margin yang lebih terkontrol.
            </p>
            <p className="text-xs text-[#43474e]">
              © {new Date().getFullYear()} CostMate
            </p>
          </div>
          <div>
            <p className="font-[var(--font-heading)] font-bold text-[#002045]">
              Navigasi
            </p>
            <ul className="mt-4 flex flex-col gap-2 text-sm text-[#43474e]">
              <li>
                <a href="#solusi" className="hover:text-[#002045]">
                  Solusi
                </a>
              </li>
              <li>
                <a href="#fitur" className="hover:text-[#002045]">
                  Fitur
                </a>
              </li>
              <li>
                <a href="#harga" className="hover:text-[#002045]">
                  Harga
                </a>
              </li>
              <li>
                <a href="#testimoni" className="hover:text-[#002045]">
                  Testimoni
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-[var(--font-heading)] font-bold text-[#002045]">
              Akun
            </p>
            <ul className="mt-4 flex flex-col gap-2 text-sm text-[#43474e]">
              <li>
                <Link href="/sign-in" className="hover:text-[#002045]">
                  Masuk
                </Link>
              </li>
              <li>
                <Link href="/sign-up" className="hover:text-[#002045]">
                  Daftar
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-[var(--font-heading)] font-bold text-[#002045]">
              Legal
            </p>
            <p className="mt-4 text-sm text-[#43474e]">
              Kebijakan privasi & ketentuan layanan akan dipublikasikan di
              halaman legal.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function HeroDashboardVisual() {
  return (
    <div
      className="relative overflow-hidden rounded-xl bg-gradient-to-br from-white to-[#eceef0] p-4 sm:p-5"
      aria-hidden
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#f87171]/90" />
          <span className="size-2.5 rounded-full bg-[#fbbf24]/90" />
          <span className="size-2.5 rounded-full bg-[#34d399]/90" />
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#43474e]">
          Dashboard
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Food cost", v: "38%", c: "text-[#0a6c44]" },
          { label: "Menu aktif", v: "24", c: "text-[#002045]" },
          { label: "Perhatian", v: "3", c: "text-[#b45309]" },
        ].map((k) => (
          <div key={k.label} className="rounded-xl bg-[#f2f4f6] p-3">
            <p className="text-[10px] font-medium text-[#43474e]">{k.label}</p>
            <p
              className={cn(
                "mt-1 font-[var(--font-heading)] text-lg font-bold",
                k.c,
              )}
            >
              {k.v}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-6 gap-1">
        {[
          40, 55, 35, 62, 48, 70, 52, 44, 58, 66, 50, 72, 45, 60, 38, 55, 64, 48,
        ].map((h, i) => (
          <div
            key={i}
            className="rounded-md bg-gradient-to-t from-[#1a365d]/25 to-[#1a365d]/5"
            style={{ height: `${h}px` }}
          />
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <div className="h-9 flex-1 rounded-lg bg-[#e6e8ea]" />
        <div className="h-9 w-28 rounded-lg bg-gradient-to-br from-[#1a365d] to-[#002045]" />
      </div>
    </div>
  );
}

function FeatureTile({
  icon: Icon,
  title,
  desc,
  iconWrapClass,
}: {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  desc: string;
  iconWrapClass: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl bg-white p-8 transition-transform hover:-translate-y-0.5",
        ambientShadow,
      )}
    >
      <div
        className={cn(
          "mb-6 flex size-12 items-center justify-center rounded-xl",
          iconWrapClass,
        )}
      >
        <Icon className="size-6" aria-hidden />
      </div>
      <h3 className="font-[var(--font-heading)] text-xl font-bold text-[#002045]">
        {title}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-[#43474e]">{desc}</p>
    </div>
  );
}

function PricingBlock({
  name,
  sub,
  price,
  suffix,
  features,
  cta,
  href,
  variant,
  badge,
}: {
  name: string;
  sub: string;
  price: string;
  suffix?: string;
  features: string[];
  cta: string;
  href: string;
  variant: "highlight" | "muted";
  badge?: string;
}) {
  const isMail = href.startsWith("mailto:");
  const btnPrimary =
    "inline-flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-br from-[#1a365d] to-[#002045] text-sm font-bold text-white transition-opacity hover:opacity-90 font-[var(--font-heading)]";
  const btnMuted =
    "inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#e6e8ea] text-sm font-bold text-[#002045] transition-colors hover:bg-[#e0e3e5] font-[var(--font-heading)]";

  return (
    <div
      className={cn(
        "relative flex flex-col rounded-xl bg-white p-10",
        variant === "highlight" && "z-10 lg:scale-[1.02]",
        variant === "highlight" ? ambientShadow : "",
      )}
      style={
        variant === "highlight"
          ? {
              boxShadow:
                "0 32px 48px -4px rgba(25,28,30,0.06), 0 0 0 2px rgba(26,54,93,0.35)",
            }
          : { boxShadow: "0 24px 40px -8px rgba(25,28,30,0.05)" }
      }
    >
      {badge ? (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-br from-[#1a365d] to-[#002045] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
          {badge}
        </span>
      ) : null}
      <h3 className="font-[var(--font-heading)] text-xl font-bold text-[#002045]">
        {name}
      </h3>
      <p className="mt-2 text-sm text-[#43474e]">{sub}</p>
      <div className="mb-8 mt-6 flex flex-wrap items-baseline gap-1">
        <span className="font-[var(--font-heading)] text-4xl font-extrabold text-[#002045]">
          {price}
        </span>
        {suffix ? (
          <span className="text-sm text-[#43474e]">{suffix}</span>
        ) : null}
      </div>
      <ul className="mb-10 flex flex-1 flex-col gap-3">
        {features.map((f) => (
          <li key={f} className="flex gap-2 text-sm text-[#43474e]">
            <Check
              className="mt-0.5 size-4 shrink-0 text-[#0a6c44]"
              aria-hidden
            />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      {isMail ? (
        <a href={href} className={variant === "highlight" ? btnPrimary : btnMuted}>
          {cta}
        </a>
      ) : (
        <Link
          href={href}
          className={variant === "highlight" ? btnPrimary : btnMuted}
        >
          {cta}
        </Link>
      )}
    </div>
  );
}
