# Kafe Kampus

Proyek Remedial Praktikum Pengembangan Aplikasi Web. Aplikasi terdiri dari katalog publik dan dashboard untuk mengelola menu dan stok.

## Prasyarat

- Node.js 22 LTS, minimum 22.17, serta npm.
- PostgreSQL 16 dan pgAdmin 4 atau psql.
- Dua terminal PowerShell serta browser.

## 1. Buat database dan jalankan API

Masuk ke pgAdmin sebagai pengguna PostgreSQL, buka Query Tool untuk database `postgres`, dan jalankan:

```sql
CREATE DATABASE kafe_db;
```

Lalu, dari folder `remedial-paw-kafe`:

```powershell
cd remedial-api-kafe
npm ci
Copy-Item .env.example .env
```

Buka `.env`, isi `DB_PASSWORD` sesuai PostgreSQL lokal dan isi `JWT_SECRET` dengan nilai acak. Perintah ini menghasilkan nilai acak yang bisa disalin ke `.env`:

```powershell
node -p "require('node:crypto').randomBytes(32).toString('hex')"
npm run dev
```

TypeORM membuat tabel `user` dan `menu` saat database pertama kali tersambung. Untuk membuat satu akun demo dan memeriksa API, gunakan terminal lain:

```powershell
$api = 'http://localhost:4000/api'
Invoke-RestMethod "$api/health"
Invoke-RestMethod -Method Post "$api/auth/register" -ContentType 'application/json' -Body (
  @{email='admin@kafe.com'; password='rahasia123'} | ConvertTo-Json
)
Invoke-RestMethod "$api/menu"
```

Email dan kata sandi di atas mengikuti skenario praktikum untuk pengembangan lokal. Konfigurasi ini menyediakan pendaftaran terbuka untuk menyiapkan akun demo.

## 2. Jalankan SPA

Dari folder `remedial-paw-kafe`, buka terminal kedua:

```powershell
cd remedial-web-kafe
npm ci
Copy-Item .env.example .env
npm run dev
```

Akses `http://localhost:5173` melalui browser. Katalog publik berada di `/menu`, halaman masuk di `/login`, dan dashboard di `/admin/menu`.

## 3. Build dan preview

```powershell
npm run check
npm run build
npm run preview
```

Jalankan perintah di atas dari folder frontend. Adapter statis membuat `build/index.html` untuk fallback rute SPA. Dari folder backend, `npm run build` menghasilkan `dist/` dan `npm start` menjalankan hasil kompilasi.

## Endpoint API

| Metode | Endpoint | Akses |
| --- | --- | --- |
| GET | `/api/health` | Publik |
| POST | `/api/auth/register` | Publik |
| POST | `/api/auth/login` | Publik |
| GET | `/api/menu` | Publik |
| POST | `/api/menu` | Bearer JWT |
| PUT | `/api/menu/:id` | Bearer JWT |
| DELETE | `/api/menu/:id` | Bearer JWT |

## Skenario uji

1. Buka `/admin/menu` dari tab privat. Halaman diarahkan ke `/login`.
2. Masuk sebagai akun demo. Tambahkan satu menu dengan stok positif dan satu dengan stok nol.
3. Kosongkan nama, masukkan harga `-5000` dan stok `-1`. Periksa galat pada tiga kolom dari respons HTTP 400.
4. Edit satu menu, ubah stok menjadi nol, lalu simpan. Periksa pembaruan di tabel dan katalog.
5. Buka katalog. Uji pencarian dan kategori. Jumlah serta isi kartu berubah tanpa memuat ulang halaman.
6. Hentikan backend, muat ulang katalog, dan periksa mode offline dengan tiga data cadangan. Jalankan build frontend dan pastikan folder `build/` terbentuk.

Uji juga tombol Hapus pada item uji, konfirmasi penghapusan, lalu Keluar.
