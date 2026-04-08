# Saji (CostMate)

Micro SaaS untuk **perhitungan HPP (biaya pangan)** F&B: bahan baku, resep/BOM, stok & log pembelian, dashboard insight, export laporan CSV, dan estimasi porsi dari stok.

## Struktur repositori

| Path | Keterangan |
|------|------------|
| `apps/web/` | Aplikasi **Next.js** (App Router), TypeScript, Tailwind, Drizzle + Neon |
| `apps/web/docs/R2-SETUP.md` | Panduan **Cloudflare R2** (upload foto resep, CORS) |
| `apps/web/env.example` | Template variabel lingkungan |

## Persyaratan

- Node.js 20+ (disarankan)
- Akun [Neon](https://neon.tech) (PostgreSQL)
- Akun [Clerk](https://clerk.com) (autentikasi)
- Opsional: bucket **Cloudflare R2** untuk foto produk resep

## Mulai cepat

```bash
cd apps/web
cp env.example .env.local
# Isi DATABASE_URL, CLERK_*, dan opsional R2_*

npm install
npm run db:migrate
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

### Skrip berguna (`apps/web`)

| Perintah | Fungsi |
|----------|--------|
| `npm run dev` | Server pengembangan |
| `npm run build` / `npm run start` | Build & production |
| `npm run lint` / `npm run typecheck` | Kualitas kode |
| `npm run db:generate` | Generate migrasi Drizzle |
| `npm run db:migrate` | Jalankan migrasi |
| `npm run db:seed` | Seed data contoh (butuh `.env.local`) |

## Stack utama

- **Next.js** 16 (App Router), **React** 19  
- **Drizzle ORM** + **Neon** (`@neondatabase/serverless`)  
- **Clerk** — login / sesi  
- **Zod** — validasi form & server actions  
- Penyimpanan file: **S3-compatible API** (R2) + presigned upload  

## Lisensi & kontribusi

Proyek privat / pengembangan internal — sesuaikan lisensi jika dipublikasikan.

Repositori: [github.com/irvanpengabdian/getcostmate](https://github.com/irvanpengabdian/getcostmate)
