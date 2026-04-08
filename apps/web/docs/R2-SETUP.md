# Cloudflare R2 — penyimpanan file (upload foto resep)

Panduan singkat untuk mengaktifkan upload dari browser ke **R2** (S3-compatible).

## 1. Buat bucket & kredensial

1. Cloudflare Dashboard → **R2** → **Create bucket** (nama bebas, mis. `saji-uploads`).
2. **Manage R2 API Tokens** → buat token dengan izin **Object Read & Write** pada bucket tersebut.
3. Catat **Account ID**, **Access Key ID**, **Secret Access Key**, nama **bucket**.

## 2. URL publik objek

Agar `<img src="...">` dan unduhan bisa mengakses file:

- Pasang **Custom Domain** untuk bucket (disarankan), atau
- Gunakan **R2.dev subdomain** (development), atau
- **Public bucket** + binding sesuai dokumentasi Cloudflare.

Nilai penuh tanpa slash di akhir masuk ke env:

`R2_PUBLIC_BASE_URL=https://pub-xxxxx.r2.dev` atau `https://cdn.domain-anda.com`

## 3. Variabel lingkungan (`apps/web/.env.local`)

Lihat juga `env.example`. Wajib diisi:

| Variabel | Contoh |
|----------|--------|
| `R2_ACCOUNT_ID` | dari dashboard |
| `R2_ACCESS_KEY_ID` | dari API token |
| `R2_SECRET_ACCESS_KEY` | dari API token |
| `R2_BUCKET` | nama bucket |
| `R2_PUBLIC_BASE_URL` | origin publik untuk menggabungkan path `recipes/{userId}/...` |

## 4. CORS (wajib untuk upload dari browser)

Tanpa CORS, **PUT** presigned dari halaman Next.js akan gagal (preflight).

Di bucket R2 → **Settings** → **CORS Policy**, contoh (sesuaikan origin):

```json
[
  {
    "AllowedOrigins": [
      "https://aplikasi-anda.com",
      "http://localhost:3000"
    ],
    "AllowedMethods": ["GET", "PUT", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag", "Content-Length"],
    "MaxAgeSeconds": 3600
  }
]
```

- **AllowedOrigins**: origin aplikasi Next.js (bukan URL R2).
- **PUT**: dipakai saat `fetch(presignedUrl, { method: "PUT", body: file })`.
- Tambahkan `http://localhost:PORT` untuk `next dev`.

## 5. Uji cepat

1. `npm run dev`, login, buka **Resep baru**.
2. Seret gambar JPEG/PNG/WebP ke zona upload.
3. Buka DevTools → **Network**: pastikan `POST /api/storage/presign-upload` → 200, lalu **PUT** ke host R2 → 200.
4. Jika PUT gagal dengan error CORS, periksa ulang policy di atas.

## 6. Keamanan

- Path objek dibentuk server: `recipes/{appUserId}/{uuid}.ext`.
- Server hanya menerima `coverImageUrl` yang prefix-nya cocok dengan `R2_PUBLIC_BASE_URL/recipes/{userId}/`.

## 7. Troubleshooting

| Gejala | Kemungkinan |
|--------|-------------|
| Presign 503 | `R2_PUBLIC_BASE_URL` kosong atau env R2 tidak lengkap. |
| PUT gagal, CORS di console | Atur CORS bucket; pastikan origin tepat (termasuk `https` vs `http`). |
| Gambar tidak tampil | `R2_PUBLIC_BASE_URL` salah atau objek tidak public/readable dari URL tersebut. |
| Build error Missing env | R2 di-import saat route dipanggil; isi env lokal / production. |
